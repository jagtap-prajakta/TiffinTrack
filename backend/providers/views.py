from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Provider
from .serializers import (
    ProviderSerializer,
    ProviderApprovalSerializer,
    ProviderProfileSerializer
    
)
from .permissions import IsAdminUserRole
# from .serializers import ProviderProfileSerializer
from .permissions import IsProviderUser

# Admin can view all provider applications
class ProviderListView(generics.ListAPIView):

    queryset = Provider.objects.select_related('user').all()
    serializer_class = ProviderSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdminUserRole
    ]


# Admin can approve or reject a provider
class ProviderApprovalView(generics.UpdateAPIView):

    queryset = Provider.objects.all()
    serializer_class = ProviderApprovalSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdminUserRole
    ]

    def update(self, request, *args, **kwargs):

        provider = self.get_object()

        if provider.approval_status != 'Pending':
            return Response(
                {'error': 'Only pending applications can be updated.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        provider.approval_status = serializer.validated_data['approval_status']

        if provider.approval_status == 'Rejected':
            provider.rejection_reason = serializer.validated_data['rejection_reason']
        else:
            provider.rejection_reason = ''

        provider.save()

        return Response(
            ProviderSerializer(provider).data,
            status=status.HTTP_200_OK
        )

# Provider can view and update their own business profile
class ProviderProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = ProviderProfileSerializer
    permission_classes = [IsAuthenticated, IsProviderUser]

    def get_object(self):
        return self.request.user.provider_profile