
from django.urls import path

from .views import (
    ProviderGenerateMonthlyBillsView,
    ProviderBillListView,
    StudentBillListView,
    ProviderRecordPaymentView
)


urlpatterns = [

    path(
        'provider/bills/generate/',
        ProviderGenerateMonthlyBillsView.as_view(),
        name='generate-monthly-bills'
    ),

    path(
        'provider/bills/',
        ProviderBillListView.as_view(),
        name='provider-bills'
    ),

    path(
        'student/bills/',
        StudentBillListView.as_view(),
        name='student-bills'
    ),

    path(
        'provider/bills/<int:bill_id>/payments/',
        ProviderRecordPaymentView.as_view(),
        name='record-bill-payment'
    ),

]
