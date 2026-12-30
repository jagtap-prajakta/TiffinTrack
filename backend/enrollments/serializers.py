
import calendar
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from accounts.models import User
from meals.models import MealPlan
from .models import Enrollment, EnrollmentMeal


def calculate_end_date(start_date, duration_type):

    if duration_type == 'Daily':
        return start_date

    if duration_type == 'Weekly':
        return start_date + timedelta(days=6)

    if duration_type == 'Monthly':

        month = start_date.month + 1
        year = start_date.year

        if month > 12:
            month = 1
            year += 1

        last_day = calendar.monthrange(year, month)[1]
        day = min(start_date.day, last_day)

        next_month = start_date.replace(
            year=year,
            month=month,
            day=day
        )

        return next_month - timedelta(days=1)

    raise serializers.ValidationError(
        'Invalid meal plan duration.'
    )


class EnrollmentSerializer(serializers.ModelSerializer):

    meal_plan = serializers.PrimaryKeyRelatedField(
        queryset=MealPlan.objects.filter(
            is_active=True,
            provider__approval_status='Approved'
        )
    )

    plan_name = serializers.CharField(
        source='meal_plan.name',
        read_only=True
    )

    provider_name = serializers.CharField(
        source='meal_plan.provider.business_name',
        read_only=True
    )

    class Meta:
        model = Enrollment
        fields = [
            'id',
            'meal_plan',
            'plan_name',
            'provider_name',
            'start_date',
            'end_date',
            'status',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'end_date',
            'status',
            'created_at'
        ]

    def validate_start_date(self, value):

        if value < timezone.localdate():
            raise serializers.ValidationError(
                'Enrollment cannot start in the past.'
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        student = self.context['request'].user

        # Lock the student row to prevent simultaneous
        # overlapping enrollments for the same student.
        User.objects.select_for_update().get(pk=student.pk)

        meal_plan = validated_data['meal_plan']
        start_date = validated_data['start_date']

        end_date = calculate_end_date(
            start_date,
            meal_plan.duration_type
        )

        overlapping = Enrollment.objects.filter(
            student=student,
            meal_plan__provider=meal_plan.provider,
            status='Active',
            start_date__lte=end_date,
            end_date__gte=start_date
        ).exists()

        if overlapping:
            raise serializers.ValidationError({
                'meal_plan': (
                    'You already have an overlapping active '
                    'enrollment with this provider.'
                )
            })

        return Enrollment.objects.create(
            student=student,
            meal_plan=meal_plan,
            start_date=start_date,
            end_date=end_date
        )


class EnrollmentMealSerializer(serializers.ModelSerializer):

    class Meta:
        model = EnrollmentMeal
        fields = [
            'id',
            'date',
            'meal_type',
            'status',
            'served_at'
        ]

        read_only_fields = fields
