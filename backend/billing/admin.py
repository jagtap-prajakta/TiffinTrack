
from django.contrib import admin
from .models import Bill, Payment


@admin.register(Bill)
class BillAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'student',
        'provider',
        'billing_period_start',
        'billing_period_end',
        'total_amount',
        'amount_paid',
        'payment_status'
    )

    list_filter = ('payment_status', 'billing_period_start')
    search_fields = ('student__email', 'provider__business_name')


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'bill',
        'amount',
        'payment_method',
        'recorded_by',
        'payment_date'
    )

    list_filter = ('payment_method', 'payment_date')
    search_fields = ('transaction_reference',)
