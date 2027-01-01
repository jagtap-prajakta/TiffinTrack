
import calendar
from decimal import Decimal, InvalidOperation
from datetime import date

from django.db import transaction
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from providers.permissions import IsApprovedProvider
from enrollments.models import Enrollment, EnrollmentMeal
from .models import Bill, Payment
from .serializers import BillSerializer, PaymentSerializer



class ProviderGenerateMonthlyBillsView(APIView):

    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def post(self, request):

        try:
            month = int(request.data.get('month'))
            year = int(request.data.get('year'))

            if month < 1 or month > 12:
                raise ValueError

            period_start = date(year, month, 1)

        except (TypeError, ValueError):
            return Response(
                {'error': 'Enter a valid month and year.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        last_day = calendar.monthrange(year, month)[1]
        period_end = date(year, month, last_day)

        if period_end >= timezone.localdate():
            return Response(
                {'error': 'Bills can only be generated after the month has ended.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        provider = request.user.provider_profile

        served_meals = EnrollmentMeal.objects.filter(
            enrollment__meal_plan__provider=provider,
            date__range=(period_start, period_end),
            status='Served'
        )

        enrollment_totals = served_meals.values(
            'enrollment_id'
        ).annotate(
            total=Sum('price')
        )

        created_bills = 0
        existing_bills = 0
        updated_bills = 0
        zero_amount_bills = 0

        processed_bill_ids = []

        with transaction.atomic():

            for item in enrollment_totals:

                total = item['total'] or Decimal('0.00')

                if total <= 0:
                    zero_amount_bills += 1
                    continue

                enrollment = Enrollment.objects.select_related(
                    'student',
                    'meal_plan__provider'
                ).get(id=item['enrollment_id'])

                bill, created = Bill.objects.get_or_create(
                    enrollment=enrollment,
                    billing_period_start=period_start,
                    defaults={
                        'student': enrollment.student,
                        'provider': provider,
                        'billing_period_end': period_end,
                        'total_amount': total,
                    }
                )

                # Lock the bill before updating its amount
                bill = Bill.objects.select_for_update().get(
                    pk=bill.pk
                )

                if created:
                    created_bills += 1
                else:
                    existing_bills += 1

                # Never make the bill total lower than the amount paid
                new_total = max(total, bill.amount_paid)

                # Update payment status
                if bill.amount_paid == new_total:
                    new_status = 'Paid'
                elif bill.amount_paid > 0:
                    new_status = 'Partially Paid'
                else:
                    new_status = 'Pending'

                changed_fields = []

                if bill.total_amount != new_total:
                    bill.total_amount = new_total
                    changed_fields.append('total_amount')

                if bill.payment_status != new_status:
                    bill.payment_status = new_status
                    changed_fields.append('payment_status')

                if changed_fields:
                    bill.save(update_fields=changed_fields)

                    if not created:
                        updated_bills += 1

                processed_bill_ids.append(bill.id)

        bills = Bill.objects.filter(
            id__in=processed_bill_ids
        ).prefetch_related('payments')

        return Response(
            {
                'message': 'Monthly billing process completed.',
                'new_bills_created': created_bills,
                'existing_bills_found': existing_bills,
                'updated_bills': updated_bills,
                'zero_amount_bills_skipped': zero_amount_bills,
                'bills': BillSerializer(
                    bills,
                    many=True
                ).data
            },
            status=status.HTTP_200_OK
        )

class ProviderBillListView(APIView):

    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get(self, request):

        provider = request.user.provider_profile

        bills = Bill.objects.filter(
            provider=provider
        ).select_related(
            'student',
            'provider',
            'enrollment'
        ).prefetch_related('payments')

        return Response(
            BillSerializer(bills, many=True).data
        )


class StudentBillListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != 'Student':
            return Response(
                {'error': 'Only students can view student bills.'},
                status=status.HTTP_403_FORBIDDEN
            )

        bills = Bill.objects.filter(
            student=request.user
        ).select_related(
            'provider',
            'enrollment'
        ).prefetch_related('payments')

        return Response(
            BillSerializer(bills, many=True).data
        )


class ProviderRecordPaymentView(APIView):

    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def post(self, request, bill_id):

        provider = request.user.provider_profile

        try:
            amount = Decimal(str(request.data.get('amount')))
        except (InvalidOperation, TypeError, ValueError):
            return Response(
                {'error': 'Enter a valid payment amount.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not amount.is_finite() or amount <= 0:
            return Response(
                {'error': 'Payment amount must be greater than zero.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if amount.as_tuple().exponent < -2:
            return Response(
                {'error': 'Payment amount can have at most two decimal places.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if amount > Decimal('99999999.99'):
            return Response(
                {'error': 'Payment amount is too large.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment_method = request.data.get('payment_method')

        if payment_method not in ['Cash', 'UPI']:
            return Response(
                {'error': 'Payment method must be Cash or UPI.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        transaction_reference = request.data.get(
            'transaction_reference', ''
        )

        if not isinstance(transaction_reference, str):
            return Response(
                {'error': 'Transaction reference must be text.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(transaction_reference) > 100:
            return Response(
                {'error': 'Transaction reference cannot exceed 100 characters.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment_method == 'UPI' and not transaction_reference.strip():
            return Response(
                {'error': 'Transaction reference is required for UPI payments.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            bill = get_object_or_404(
                Bill.objects.select_for_update(),
                id=bill_id,
                provider=provider
            )

            remaining_amount = bill.total_amount - bill.amount_paid

            if amount > remaining_amount:
                return Response(
                    {
                        'error': 'Payment cannot exceed the remaining bill amount.',
                        'remaining_amount': str(remaining_amount)
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            payment = Payment.objects.create(
                bill=bill,
                recorded_by=request.user,
                amount=amount,
                payment_method=payment_method,
                transaction_reference=transaction_reference
            )

            bill.amount_paid += amount

            if bill.amount_paid == bill.total_amount:
                bill.payment_status = 'Paid'
            else:
                bill.payment_status = 'Partially Paid'

            bill.save(
                update_fields=['amount_paid', 'payment_status']
            )

        return Response(
            {
                'message': 'Payment recorded successfully.',
                'payment': PaymentSerializer(payment).data,
                'bill': BillSerializer(bill).data
            },
            status=status.HTTP_201_CREATED
        )
