
from datetime import timedelta

from django.utils import timezone

from enrollments.models import Enrollment, EnrollmentMeal
from meals.models import DailyMenu, ProviderHoliday


# Meal types and their related fields in MealPlan and DailyMenu
MEAL_SETTINGS = {
    'Breakfast': ('includes_breakfast', 'breakfast_available'),
    'Lunch': ('includes_lunch', 'lunch_available'),
    'Dinner': ('includes_dinner', 'dinner_available'),
}


def generate_meals_for_date(enrollment, date):

    # Do not generate or modify meals for past dates
    if date < timezone.localdate():
        return

    if enrollment.status != 'Active':
        return

    if not (enrollment.start_date <= date <= enrollment.end_date):
        return

    provider = enrollment.meal_plan.provider

    # Check whether the provider has declared a holiday
    holiday = ProviderHoliday.objects.filter(
        provider=provider,
        date=date
    ).exists()

    # Get the provider's menu for this date
    daily_menu = DailyMenu.objects.filter(
        provider=provider,
        date=date
    ).first()

    for meal_type, fields in MEAL_SETTINGS.items():

        plan_field, menu_field = fields

        # Check whether this meal is included in the student's plan
        included = getattr(enrollment.meal_plan, plan_field)

        if not included:
            continue

        # Check whether a meal record already exists
        meal = EnrollmentMeal.objects.filter(
            enrollment=enrollment,
            date=date,
            meal_type=meal_type
        ).first()

        # Check whether the meal is available
        available = (
            not holiday
            and daily_menu is not None
            and getattr(daily_menu, menu_field)
        )

        if available:

            if meal is None:

                # Save the meal price when the meal record is created
                meal_price = getattr(
                    enrollment.meal_plan,
                    f'{meal_type.lower()}_price'
                )

                EnrollmentMeal.objects.create(
                    enrollment=enrollment,
                    date=date,
                    meal_type=meal_type,
                    price=meal_price,
                    status='Scheduled'
                )

            elif meal.status == 'Not Served':

                # Restore a previously unavailable future/today meal
                meal.status = 'Scheduled'
                meal.save(update_fields=['status'])

        else:

            # Mark only scheduled meals as unavailable
            if meal and meal.status == 'Scheduled':

                meal.status = 'Not Served'
                meal.save(update_fields=['status'])


def generate_meals_for_enrollment(enrollment):

    current_date = enrollment.start_date

    while current_date <= enrollment.end_date:

        generate_meals_for_date(
            enrollment,
            current_date
        )

        current_date += timedelta(days=1)


def sync_provider_date(provider, date):

    enrollments = Enrollment.objects.filter(
        meal_plan__provider=provider,
        status='Active',
        start_date__lte=date,
        end_date__gte=date
    ).select_related('meal_plan')

    for enrollment in enrollments:

        generate_meals_for_date(
            enrollment,
            date
        )
