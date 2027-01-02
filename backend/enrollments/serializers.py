
import calendar
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from accounts.models import User
from meals.models import MealPlan
from .models import (
    Enrollment,
    EnrollmentMeal,
    MealCancellationRequest
)
from .services import generate_meals_for_enrollment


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

        enrollment = Enrollment.objects.create(
            student=student,
            meal_plan=meal_plan,
            start_date=start_date,
            end_date=end_date
        )

        generate_meals_for_enrollment(enrollment)

        return enrollment


class EnrollmentMealSerializer(serializers.ModelSerializer):

    skip_cutoff_time = serializers.SerializerMethodField()

    def get_skip_cutoff_time(self, obj):
        provider = obj.enrollment.meal_plan.provider

        cutoff_times = {
            'Breakfast': provider.breakfast_cutoff_time,
            'Lunch': provider.lunch_cutoff_time,
            'Dinner': provider.dinner_cutoff_time,
        }

        cutoff_time = cutoff_times.get(obj.meal_type)

        if cutoff_time:
            return cutoff_time.strftime('%H:%M')

        return None

    class Meta:
        model = EnrollmentMeal
        fields = [
            'id',
            'date',
            'meal_type',
            'status',
            'served_at',
            'skip_cutoff_time'
        ]

        read_only_fields = fields

class ProviderMealSerializer(serializers.ModelSerializer):

    student_name = serializers.CharField(
        source='enrollment.student.get_full_name',
        read_only=True
    )

    student_email = serializers.CharField(
        source='enrollment.student.email',
        read_only=True
    )

    plan_name = serializers.CharField(
        source='enrollment.meal_plan.name',
        read_only=True
    )

    class Meta:
        model = EnrollmentMeal
        fields = [
            'id',
            'student_name',
            'student_email',
            'plan_name',
            'date',
            'meal_type',
            'price',
            'status',
            'served_at'
        ]


class CancellationRequestSerializer(serializers.ModelSerializer):

    student_email = serializers.CharField(
        source='meal.enrollment.student.email',
        read_only=True
    )

    meal_type = serializers.CharField(
        source='meal.meal_type',
        read_only=True
    )

    date = serializers.DateField(
        source='meal.date',
        read_only=True
    )

    class Meta:
        model = MealCancellationRequest
        fields = [
            'id',
            'student_email',
            'meal_type',
            'date',
            'request_type',
            'status',
            'reason',
            'provider_response',
            'requested_at',
            'reviewed_at'
        ]

        read_only_fields = fields
