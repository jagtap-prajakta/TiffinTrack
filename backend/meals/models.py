
from django.db import models
from django.core.exceptions import ValidationError
from django.db.models import Q
from providers.models import Provider


class MealPlan(models.Model):

    DURATION_CHOICES = [
        ('Daily', 'Daily'),
        ('Weekly', 'Weekly'),
        ('Monthly', 'Monthly'),
    ]

    provider = models.ForeignKey(
        Provider,
        on_delete=models.CASCADE,
        related_name='meal_plans'
    )

    name = models.CharField(max_length=150)

    description = models.TextField(blank=True)

    duration_type = models.CharField(
        max_length=20,
        choices=DURATION_CHOICES
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    breakfast_price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )

    lunch_price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )

    dinner_price = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0
    )

    includes_breakfast = models.BooleanField(default=False)
    includes_lunch = models.BooleanField(default=False)
    includes_dinner = models.BooleanField(default=False)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['provider', 'name'],
                name='unique_meal_plan_name_per_provider'
            ),
            models.CheckConstraint(
                condition=Q(price__gte=0),
                name='meal_plan_price_nonnegative'
            ),
            models.CheckConstraint(
                condition=(
                    Q(includes_breakfast=True) |
                    Q(includes_lunch=True) |
                    Q(includes_dinner=True)
                ),
                name='meal_plan_has_at_least_one_meal'
            ),
        ]

    def clean(self):
        if not (
            self.includes_breakfast or
            self.includes_lunch or
            self.includes_dinner
        ):
            raise ValidationError(
                'A meal plan must include at least one meal.'
            )

    def __str__(self):
        return self.name


class DailyMenu(models.Model):

    provider = models.ForeignKey(
        Provider,
        on_delete=models.CASCADE,
        related_name='daily_menus'
    )

    date = models.DateField()

    breakfast_available = models.BooleanField(default=False)
    breakfast_menu = models.TextField(blank=True)

    lunch_available = models.BooleanField(default=False)
    lunch_menu = models.TextField(blank=True)

    dinner_available = models.BooleanField(default=False)
    dinner_menu = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['provider', 'date'],
                name='unique_daily_menu_per_provider'
            )
        ]
        ordering = ['date']

    def __str__(self):
        return f"{self.provider.business_name} - {self.date}"


class WeeklyMenu(models.Model):

    WEEKDAY_CHOICES = [
        (0, 'Monday'),
        (1, 'Tuesday'),
        (2, 'Wednesday'),
        (3, 'Thursday'),
        (4, 'Friday'),
        (5, 'Saturday'),
        (6, 'Sunday'),
    ]

    provider = models.ForeignKey(
        Provider,
        on_delete=models.CASCADE,
        related_name='weekly_menus'
    )

    weekday = models.IntegerField(
        choices=WEEKDAY_CHOICES
    )

    breakfast_available = models.BooleanField(default=False)
    breakfast_menu = models.TextField(blank=True)

    lunch_available = models.BooleanField(default=False)
    lunch_menu = models.TextField(blank=True)

    dinner_available = models.BooleanField(default=False)
    dinner_menu = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['provider', 'weekday'],
                name='unique_weekly_menu_per_provider_day'
            )
        ]
        ordering = ['weekday']

    def __str__(self):
        return f"{self.provider.business_name} - {self.get_weekday_display()}"

class ProviderHoliday(models.Model):

    provider = models.ForeignKey(
        Provider,
        on_delete=models.CASCADE,
        related_name='holidays'
    )

    date = models.DateField()

    reason = models.CharField(
        max_length=255,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['provider', 'date'],
                name='unique_provider_holiday'
            )
        ]
        ordering = ['date']

    def __str__(self):
        return f"{self.provider.business_name} - Holiday: {self.date}"
