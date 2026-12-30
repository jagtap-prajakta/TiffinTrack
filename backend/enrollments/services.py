
from datetime import timedelta

from enrollments.models import Enrollment, EnrollmentMeal
from meals.models import DailyMenu, ProviderHoliday


MEAL_SETTINGS = {
    'Breakfast': ('includes_breakfast', 'breakfast_available'),
    'Lunch': ('includes_lunch', 'lunch_available'),
    'Dinner': ('includes_dinner', 'dinner_available'),
}


def generate_meals_for_date(enrollment, date):

    if enrollment.status != 'Active':
        return

    if not (enrollment.start_date <= date <= enrollment.end_date):
        return

    provider = enrollment.meal_plan.provider

    holiday = ProviderHoliday.objects.filter(
        provider=provider,
        date=date
    ).exists()

    daily_menu = DailyMenu.objects.filter(
        provider=provider,
        date=date
    ).first()

    for meal_type, fields in MEAL_SETTINGS.items():

        plan_field, menu_field = fields

        included = getattr(enrollment.meal_plan, plan_field)

        if not included:
            continue

        meal = EnrollmentMeal.objects.filter(
            enrollment=enrollment,
            date=date,
            meal_type=meal_type
        ).first()

        available = (
            not holiday
            and daily_menu is not None
            and getattr(daily_menu, menu_field)
        )

        if available:

            if meal is None:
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

        elif meal and meal.status == 'Scheduled':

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
