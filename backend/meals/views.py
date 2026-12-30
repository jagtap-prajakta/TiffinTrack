
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import MealPlan, DailyMenu, ProviderHoliday
from .serializers import (
    MealPlanSerializer,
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
