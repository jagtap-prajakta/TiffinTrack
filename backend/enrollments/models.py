
from django.db import models
from django.conf import settings
from meals.models import MealPlan


class Enrollment(models.Model):

    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='enrollments'
    )

    meal_plan = models.ForeignKey(
        MealPlan,
        on_delete=models.PROTECT,
        related_name='enrollments'
    )

    start_date = models.DateField()
    end_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Active'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return (
            f"{self.student.email} - "
            f"{self.meal_plan.name}"
        )


class EnrollmentMeal(models.Model):

    MEAL_CHOICES = [
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Dinner', 'Dinner'),
    ]

    STATUS_CHOICES = [
        ('Scheduled', 'Scheduled'),
        ('Skipped', 'Skipped'),
        ('Served', 'Served'),
        ('Not Served', 'Not Served'),
    ]

    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name='daily_meals'
    )

    date = models.DateField()

    meal_type = models.CharField(
        max_length=20,
        choices=MEAL_CHOICES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Scheduled'
    )

    served_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date', 'meal_type']
        constraints = [
            models.UniqueConstraint(
                fields=['enrollment', 'date', 'meal_type'],
                name='unique_enrollment_meal_per_day'
            )
        ]

    def __str__(self):
        return (
            f"{self.enrollment.student.email} - "
            f"{self.meal_type} - {self.date}"
        )
