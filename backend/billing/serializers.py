
from rest_framework import serializers
from .models import Bill, Payment


class PaymentSerializer(serializers.ModelSerializer):

    recorded_by_email = serializers.CharField(
        source='recorded_by.email',
        read_only=True
    )

    class Meta:
        model = Payment
        fields = [
            'id',
            'amount',
            'payment_method',
            'transaction_reference',
            'payment_date',
            'recorded_by_email'
        ]

        read_only_fields = fields


class BillSerializer(serializers.ModelSerializer):

    student_email = serializers.CharField(
        source='student.email',
        read_only=True
    )

    provider_name = serializers.CharField(
        source='provider.business_name',
        read_only=True
    )

    payments = PaymentSerializer(
        many=True,
        read_only=True
    )

    remaining_amount = serializers.SerializerMethodField()

    class Meta:
        model = Bill
        fields = [
            'id',
            'student_email',
            'provider_name',
            'enrollment',
            'billing_period_start',
            'billing_period_end',
            'total_amount',
            'amount_paid',
            'remaining_amount',
            'payment_status',
            'generated_at',
            'payments'
        ]

        read_only_fields = fields

    def get_remaining_amount(self, obj):
        return obj.total_amount - obj.amount_paid
