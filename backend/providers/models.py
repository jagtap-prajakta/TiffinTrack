
from django.db import models
from django.conf import settings
from datetime import time


class Provider(models.Model):

    APPROVAL_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='provider_profile'
    )

    business_name = models.CharField(max_length=150)

    address = models.TextField()

    area = models.CharField(max_length=100)

    description = models.TextField(blank=True)

    approval_status = models.CharField(
        max_length=20,
        choices=APPROVAL_CHOICES,
        default='Pending'
    )

    rejection_reason = models.TextField(blank=True)


    # Last time to request a normal meal skip
    breakfast_cutoff_time = models.TimeField(
        default=time(7, 0)
    )

    lunch_cutoff_time = models.TimeField(
        default=time(10, 0)
    )

    dinner_cutoff_time = models.TimeField(
        default=time(16, 0)
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.business_name
