
from django.contrib import admin
from .models import MealPlan, DailyMenu, ProviderHoliday


@admin.register(MealPlan)
class MealPlanAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'provider',
        'duration_type',
        'price',
        'is_active'
    )
    list_filter = ('duration_type', 'is_active')
    search_fields = ('name', 'provider__business_name')


@admin.register(DailyMenu)
class DailyMenuAdmin(admin.ModelAdmin):
    list_display = ('provider', 'date')
    list_filter = ('date',)
    search_fields = ('provider__business_name',)


@admin.register(ProviderHoliday)
class ProviderHolidayAdmin(admin.ModelAdmin):
    list_display = ('provider', 'date', 'reason')
    list_filter = ('date',)
    search_fields = ('provider__business_name',)
