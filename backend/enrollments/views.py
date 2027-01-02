
from datetime import datetime, timedelta

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from notifications.utils import create_notification


from .models import (
    Enrollment,
    EnrollmentMeal,
    MealCancellationRequest
)
from .serializers import (
    EnrollmentSerializer,
    EnrollmentMealSerializer,
    CancellationRequestSerializer,
    ProviderMealSerializer
)
from .permissions import IsStudentUser

from providers.permissions import IsApprovedProvider


class EnrollmentListCreateView(generics.ListCreateAPIView):

    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated, IsStudentUser]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user
        ).select_related(
            'meal_plan',
            'meal_plan__provider'
        )


class EnrollmentDetailView(generics.RetrieveAPIView):

    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated, IsStudentUser]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user
        ).select_related(
            'meal_plan',
            'meal_plan__provider'
        )


class StudentMealListView(generics.ListAPIView):

    serializer_class = EnrollmentMealSerializer
    permission_classes = [IsAuthenticated, IsStudentUser]

    def get_queryset(self):

        queryset = EnrollmentMeal.objects.filter(
            enrollment__student=self.request.user
        )

        date = self.request.query_params.get('date')

        if date:
            queryset = queryset.filter(date=date)

        return queryset.select_related(
            'enrollment',
            'enrollment__meal_plan',
            'enrollment__meal_plan__provider'
            )


class StudentMealSkipView(APIView):

    permission_classes = [IsAuthenticated, IsStudentUser]

    @transaction.atomic
    def post(self, request, pk):

        meal = get_object_or_404(
            EnrollmentMeal.objects.select_for_update(),
            pk=pk,
            enrollment__student=request.user
        )

        today = timezone.localdate()
        now = timezone.localtime()

        if meal.status != 'Scheduled':
            return Response(
                {'error': 'Only scheduled meals can be skipped.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if meal.date <= today:
            return Response(
                {'error': 'Normal skips must be requested before the meal date.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        provider = meal.enrollment.meal_plan.provider

        cutoff_date = meal.date - timedelta(days=1)

        cutoff_times = {
            'Breakfast': provider.breakfast_cutoff_time,
            'Lunch': provider.lunch_cutoff_time,
            'Dinner': provider.dinner_cutoff_time,
        }

        cutoff_time = cutoff_times.get(meal.meal_type)

        if cutoff_time is None:
            return Response(
                {'error': 'Invalid meal type.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cutoff_datetime = timezone.make_aware(
            datetime.combine(cutoff_date, cutoff_time),
            timezone.get_current_timezone()
        )

        if now >= cutoff_datetime:
            return Response(
                {'error': "The normal skip deadline has passed. Use emergency cancellation for today's meal."},
                status=status.HTTP_400_BAD_REQUEST
            )

        pending = MealCancellationRequest.objects.filter(
            meal=meal,
            status='Pending'
        ).exists()

        if pending:
            return Response(
                {'error': 'A cancellation request is already pending.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        meal.status = 'Skipped'
        meal.save(update_fields=['status'])

        MealCancellationRequest.objects.create(
            meal=meal,
            request_type='Normal',
            status='Approved',
            reason='Normal skip requested by student.',
            reviewed_at=timezone.now()
        )

        return Response(
            {
                'message': 'Meal skipped successfully.',
                'meal': EnrollmentMealSerializer(meal).data
            },
            status=status.HTTP_200_OK
        )


class StudentEmergencyCancellationView(APIView):

    permission_classes = [IsAuthenticated, IsStudentUser]

    @transaction.atomic
    def post(self, request, pk):

        meal = get_object_or_404(
            EnrollmentMeal.objects.select_for_update(),
            pk=pk,
            enrollment__student=request.user
        )

        today = timezone.localdate()

        if meal.date != today:
            return Response(
                {'error': 'Emergency cancellation is only available for today’s meal.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if meal.status != 'Scheduled':
            return Response(
                {'error': 'Only scheduled meals can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        reason = request.data.get('reason', '').strip()

        if not reason:
            return Response(
                {'error': 'Please provide a reason for emergency cancellation.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        pending = MealCancellationRequest.objects.filter(
            meal=meal,
            status='Pending'
        ).exists()

        if pending:
            return Response(
                {'error': 'A cancellation request is already pending.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cancellation = MealCancellationRequest.objects.create(
            meal=meal,
            request_type='Emergency',
            status='Pending',
            reason=reason
        )
        provider = meal.enrollment.meal_plan.provider
        create_notification(
            recipient=provider.user,
            title='New Emergency Cancellation Request',
            message=(
                f'{meal.enrollment.student.email} has requested '
                f'emergency cancellation for {meal.meal_type} '
                f'on {meal.date}. Reason: {reason}'
                ),
                notification_type='emergency_cancellation',
                related_id=cancellation.id
                )

        return Response(
            {
                'message': 'Emergency cancellation request sent to provider.',
                'request': CancellationRequestSerializer(cancellation).data
            },
            status=status.HTTP_201_CREATED
        )


class ProviderCancellationRequestListView(generics.ListAPIView):

    serializer_class = CancellationRequestSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):

        return MealCancellationRequest.objects.filter(
            meal__enrollment__meal_plan__provider=self.request.user.provider_profile,
            status='Pending'
        ).select_related(
            'meal',
            'meal__enrollment',
            'meal__enrollment__student'
        )



class ProviderCancellationReviewView(APIView):

    permission_classes = [IsAuthenticated, IsApprovedProvider]

    @transaction.atomic
    def patch(self, request, pk):

        provider = request.user.provider_profile

        cancellation = get_object_or_404(
            MealCancellationRequest.objects.select_for_update(),
            pk=pk,
            meal__enrollment__meal_plan__provider=provider
        )

        if cancellation.status != 'Pending':
            return Response(
                {'error': 'This request has already been reviewed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        decision = request.data.get('status')

        if decision not in ['Approved', 'Rejected']:
            return Response(
                {'error': 'Status must be Approved or Rejected.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        response_text = request.data.get(
            'provider_response',
            ''
        ).strip()

        if decision == 'Rejected' and not response_text:
            return Response(
                {'error': 'Please provide a reason for rejection.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        meal = EnrollmentMeal.objects.select_for_update().get(
            pk=cancellation.meal_id
        )

        if meal.status != 'Scheduled':
            return Response(
                {'error': 'This meal is no longer scheduled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cancellation.status = decision
        cancellation.provider_response = response_text
        cancellation.reviewed_at = timezone.now()
        cancellation.save()

        if decision == 'Approved':
            meal.status = 'Skipped'
            meal.save(update_fields=['status'])

        if decision == 'Approved':
            message = (
                f'Your emergency cancellation request for '
                f'{meal.meal_type} on {meal.date} has been approved.'
            )
        else:
            message = (
                f'Your emergency cancellation request for '
                f'{meal.meal_type} on {meal.date} has been rejected. '
                f'Reason: {response_text}'
            )

        create_notification(
            recipient=meal.enrollment.student,
            title=f'Emergency Cancellation {decision}',
            message=message,
            notification_type='cancellation_review',
            related_id=cancellation.id
        )

        return Response(
            {
                'message': f'Emergency request {decision.lower()}.',
                'request': CancellationRequestSerializer(cancellation).data
            },
            status=status.HTTP_200_OK
        )



class ProviderMarkMealServedView(APIView):

    permission_classes = [IsAuthenticated, IsApprovedProvider]

    @transaction.atomic
    def post(self, request, pk):

        provider = request.user.provider_profile

        meal = get_object_or_404(
            EnrollmentMeal.objects.select_for_update(),
            pk=pk,
            enrollment__meal_plan__provider=provider
        )

        if meal.date != timezone.localdate():
            return Response(
                {'error': 'Only today’s meals can be marked as served.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if meal.status != 'Scheduled':
            return Response(
                {'error': 'Only scheduled meals can be marked as served.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        pending_request = MealCancellationRequest.objects.filter(
            meal=meal,
            status='Pending'
        ).exists()

        if pending_request:
            return Response(
            {'error': 'This meal has a pending emergency cancellation request.'},
            status=status.HTTP_400_BAD_REQUEST
        )

        meal.status = 'Served'
        meal.served_at = timezone.now()

        meal.save(
            update_fields=['status', 'served_at']
        )

        return Response(
            {
                'message': 'Meal marked as served.',
                'meal': EnrollmentMealSerializer(meal).data
            },
            status=status.HTTP_200_OK
        )

class ProviderMealListView(generics.ListAPIView):

    serializer_class = ProviderMealSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):

        provider = self.request.user.provider_profile

        queryset = EnrollmentMeal.objects.filter(
            enrollment__meal_plan__provider=provider
        ).select_related(
            'enrollment',
            'enrollment__student',
            'enrollment__meal_plan'
        )

        date = self.request.query_params.get('date')

        if date:
            queryset = queryset.filter(date=date)

        return queryset.order_by('date', 'meal_type')
