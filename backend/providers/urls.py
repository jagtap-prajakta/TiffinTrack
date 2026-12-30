
from django.urls import path

from .views import ProviderListView, ProviderApprovalView, ProviderProfileView


urlpatterns = [
    path(
        'api/admin/providers/',
        ProviderListView.as_view(),
        name='provider_list'
    ),

    path(
        'api/admin/providers/<int:pk>/approval/',
        ProviderApprovalView.as_view(),
        name='provider_approval'
    ),

    path(
    'provider/profile/',
    ProviderProfileView.as_view(),
    name='provider_profile'
),
]
