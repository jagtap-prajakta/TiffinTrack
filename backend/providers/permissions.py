from rest_framework.permissions import BasePermission


class IsAdminUserRole(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_authenticated
            and request.user.role == 'Admin'
            and request.user.is_staff
            and request.user.is_superuser
        )

class IsApprovedProvider(BasePermission):

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        if request.user.role != 'Provider':
            return False

        try:
            return request.user.provider_profile.approval_status == 'Approved'

        except Exception:
            return False

class IsProviderUser(BasePermission):

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        if request.user.role != 'Provider':
            return False

        return hasattr(request.user, 'provider_profile')