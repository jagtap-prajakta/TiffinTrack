
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db.models import Q


class Bill(models.Model):

    PAYMENT_STATUS = [
        ('Pending', 'Pending'),
        ('Partially Paid', 'Partially Paid'),
        ('Paid', 'Paid'),
    ]

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='bills'
    )

    provider = models.ForeignKey(
        'providers.Provider',
        on_delete=models.PROTECT,
        related_name='bills'
    )

    enrollment = models.ForeignKey(
        'enrollments.Enrollment',
        on_delete=models.PROTECT,
        related_name='bills'
    )

    billing_period_start = models.DateField()
    billing_period_end = models.DateField()

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)]
    )

    amount_paid = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)]
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS,
        default='Pending'
    )

    generated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-billing_period_start']
        constraints = [
            models.UniqueConstraint(
                fields=['enrollment', 'billing_period_start'],
                name='unique_monthly_enrollment_bill'
            ),
            models.CheckConstraint(
                condition=Q(total_amount__gte=0),
                name='bill_total_nonnegative'
            ),
            models.CheckConstraint(
                condition=Q(amount_paid__gte=0),
                name='bill_paid_nonnegative'
            ),
            models.CheckConstraint(
                condition=Q(amount_paid__lte=models.F('total_amount')),
                name='bill_payment_not_over_total'
            ),
            models.CheckConstraint(
                condition=Q(billing_period_end__gte=models.F('billing_period_start')),
                name='bill_valid_billing_period'
            ),
        ]

    def __str__(self):
        return f"Bill #{self.id} - {self.student.email}"


class Payment(models.Model):

    PAYMENT_METHODS = [
        ('Cash', 'Cash'),
        ('UPI', 'UPI'),
    ]

    bill = models.ForeignKey(
        Bill,
        on_delete=models.PROTECT,
        related_name='payments'
    )

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='recorded_payments'
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_METHODS
    )

    transaction_reference = models.CharField(
        max_length=100,
        blank=True
    )

    payment_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-payment_date']
        constraints = [
            models.CheckConstraint(
                condition=Q(amount__gt=0),
                name='payment_amount_positive'
            )
        ]

    def __str__(self):
        return f"Payment #{self.id} - {self.amount}"
