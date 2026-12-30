
from django.urls import path

from .views import ProviderListView, ProviderApprovalView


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
]
