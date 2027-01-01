
from django.contrib import admin
from .models import Enrollment, EnrollmentMeal


class EnrollmentMealInline(admin.TabularInline):
    model = EnrollmentMeal
    extra = 0


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = (
        'student',
        'meal_plan',
        'start_date',
        'end_date',
        'status'
    )

    list_filter = ('status', 'start_date')
    search_fields = (
        'student__email',
        'meal_plan__name'
    )

    inlines = [EnrollmentMealInline]


@admin.register(EnrollmentMeal)
class EnrollmentMealAdmin(admin.ModelAdmin):
    list_display = (
        'enrollment',
        'date',
        'meal_type',
        'status'
    )

    list_filter = ('date', 'meal_type', 'status')
