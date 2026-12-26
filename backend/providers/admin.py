
from django.contrib import admin
from .models import Provider


@admin.register(Provider)
class ProviderAdmin(admin.ModelAdmin):

    list_display = (
        'business_name',
        'user',
        'area',
        'approval_status',
        'created_at'
    )

    list_filter = ('approval_status', 'area')

    search_fields = (
        'business_name',
        'user__email',
        
    )

    ordering = ('-created_at',)
