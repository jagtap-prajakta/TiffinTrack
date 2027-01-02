
from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from datetime import date
from django.utils import timezone
from enrollments.models import Enrollment

from .models import MealPlan, DailyMenu, WeeklyMenu, ProviderHoliday
from .serializers import (
    MealPlanSerializer,
    StudentMealPlanSerializer,
    DailyMenuSerializer,
    WeeklyMenuSerializer,
    ProviderHolidaySerializer
)

from providers.permissions import IsApprovedProvider
from enrollments.services import sync_provider_date, sync_provider_weekday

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
class StudentDailyMenuListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != 'Student':
            raise PermissionDenied(
                'Only students can view daily menus.'
            )

        menu_date = request.query_params.get('date')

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

        provider_ids = Enrollment.objects.filter(
            student=request.user,
            status='Active',
            start_date__lte=menu_date,
            end_date__gte=menu_date
        ).values_list(
            'meal_plan__provider_id',
            flat=True
        ).distinct()

        menus = []

        for provider_id in provider_ids:

            # A holiday overrides both types of menus.
            if ProviderHoliday.objects.filter(
                provider_id=provider_id,
                date=menu_date
            ).exists():
                continue

            # Date-specific menu takes priority.
            menu = DailyMenu.objects.filter(
                provider_id=provider_id,
                date=menu_date
            ).first()

            if menu:
                menus.append(DailyMenuSerializer(menu).data)
                continue

            # Otherwise, use the repeating weekly menu.
            menu = WeeklyMenu.objects.filter(
                provider_id=provider_id,
                weekday=menu_date.weekday()
            ).first()

            if menu:
                menus.append({
                    'id': menu.id,
                    'date': menu_date,
                    'breakfast_available': menu.breakfast_available,
                    'breakfast_menu': menu.breakfast_menu,
                    'lunch_available': menu.lunch_available,
                    'lunch_menu': menu.lunch_menu,
                    'dinner_available': menu.dinner_available,
                    'dinner_menu': menu.dinner_menu
                })

        return Response(menus)

    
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

# Provider weekly menus
class WeeklyMenuListCreateView(generics.ListCreateAPIView):

    serializer_class = WeeklyMenuSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return WeeklyMenu.objects.filter(
            provider=self.request.user.provider_profile
        )

    def perform_create(self, serializer):

        menu = serializer.save(
            provider=self.request.user.provider_profile
        )

        sync_provider_weekday(
            menu.provider,
            menu.weekday
        )


class WeeklyMenuDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = WeeklyMenuSerializer
    permission_classes = [IsAuthenticated, IsApprovedProvider]

    def get_queryset(self):
        return WeeklyMenu.objects.filter(
            provider=self.request.user.provider_profile
        )

    def perform_update(self, serializer):

        old_weekday = self.get_object().weekday
        menu = serializer.save()

        sync_provider_weekday(
            menu.provider,
            old_weekday
        )

        if menu.weekday != old_weekday:
            sync_provider_weekday(
                menu.provider,
                menu.weekday
            )

    def perform_destroy(self, instance):

        provider = instance.provider
        weekday = instance.weekday

        instance.delete()

        sync_provider_weekday(
            provider,
            weekday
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
