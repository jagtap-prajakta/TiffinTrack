
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from datetime import date
from django.utils import timezone
from enrollments.models import Enrollment

from .models import MealPlan, DailyMenu, ProviderHoliday
from .serializers import (
    MealPlanSerializer,
    StudentMealPlanSerializer,
    DailyMenuSerializer,
    ProviderHolidaySerializer
)

from providers.permissions import IsApprovedProvider
from enrollments.services import sync_provider_date


# Provider meal plans
class MealPlanListCreateView(generics.ListCreateAPIView):

    serializer_class = MealPlanSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return MealPlan.objects.filter(
            provider=self.request.user.provider_profile
        )

    def perform_create(self, serializer):
        serializer.save(
            provider=self.request.user.provider_profile
        )


class MealPlanDetailView(generics.RetrieveUpdateAPIView):

    serializer_class = MealPlanSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return MealPlan.objects.filter(
            provider=self.request.user.provider_profile
        )


# Student meal plan browsing
class StudentMealPlanListView(generics.ListAPIView):

    serializer_class = StudentMealPlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        if self.request.user.role != 'Student':
            raise PermissionDenied(
                'Only students can browse meal plans.'
            )

        return MealPlan.objects.filter(
            provider__approval_status='Approved',
            is_active=True
        ).select_related('provider')


# Student daily menus
class StudentDailyMenuListView(generics.ListAPIView):

    serializer_class = DailyMenuSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        if self.request.user.role != 'Student':
            raise PermissionDenied(
                'Only students can view daily menus.'
            )

        menu_date = self.request.query_params.get('date')

        if menu_date:
            try:
                menu_date = date.fromisoformat(menu_date)
            except ValueError:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({
                    'date': 'Enter a valid date in YYYY-MM-DD format.'
                })
        else:
            menu_date = timezone.localdate()

        # Get providers where the student has an active
        # enrollment covering the requested date.
        provider_ids = Enrollment.objects.filter(
            student=self.request.user,
            status='Active',
            start_date__lte=menu_date,
            end_date__gte=menu_date
        ).values_list(
            'meal_plan__provider_id',
            flat=True
        ).distinct()

        return DailyMenu.objects.filter(
            provider_id__in=provider_ids,
            date=menu_date
        ).select_related('provider')


# Provider daily menus
class DailyMenuListCreateView(generics.ListCreateAPIView):

    serializer_class = DailyMenuSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):

        queryset = DailyMenu.objects.filter(
            provider=self.request.user.provider_profile
        )

        date = self.request.query_params.get('date')

        if date:
            queryset = queryset.filter(date=date)

        return queryset

    def perform_create(self, serializer):

        menu = serializer.save(
            provider=self.request.user.provider_profile
        )

        sync_provider_date(
            menu.provider,
            menu.date
        )


class DailyMenuDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = DailyMenuSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return DailyMenu.objects.filter(
            provider=self.request.user.provider_profile
        )

    def perform_update(self, serializer):

        menu = serializer.save()

        sync_provider_date(
            menu.provider,
            menu.date
        )

    def perform_destroy(self, instance):

        provider = instance.provider
        date = instance.date

        instance.delete()

        sync_provider_date(
            provider,
            date
        )


# Provider holidays
class ProviderHolidayListCreateView(generics.ListCreateAPIView):

    serializer_class = ProviderHolidaySerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return ProviderHoliday.objects.filter(
            provider=self.request.user.provider_profile
        )

    def perform_create(self, serializer):

        holiday = serializer.save(
            provider=self.request.user.provider_profile
        )

        sync_provider_date(
            holiday.provider,
            holiday.date
        )


class ProviderHolidayDetailView(generics.RetrieveDestroyAPIView):

    serializer_class = ProviderHolidaySerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return ProviderHoliday.objects.filter(
            provider=self.request.user.provider_profile
        )

    def perform_destroy(self, instance):

        provider = instance.provider
        date = instance.date

        instance.delete()

        sync_provider_date(
            provider,
            date
        )
