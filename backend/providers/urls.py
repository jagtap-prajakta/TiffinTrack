from django.urls import path
from .views import ProviderListView, ProviderApprovalView


urlpatterns = [
    path('admin/providers/', ProviderListView.as_view(), name='provider_list'),
    path(
        'admin/providers/<int:pk>/approval/',
        ProviderApprovalView.as_view(),
        name='provider_approval'
    ),
]