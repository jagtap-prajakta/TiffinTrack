
from rest_framework import serializers
from .models import Provider


class ProviderSerializer(serializers.ModelSerializer):

    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)

    class Meta:
        model = Provider
        fields = [
            'id',
            'business_name',
            'email',
            'phone',
            'address',
            'area',
            'description',
            'approval_status',
            'rejection_reason',
            'created_at'
        ]


class ProviderApprovalSerializer(serializers.Serializer):

    approval_status = serializers.ChoiceField(
        choices=['Approved', 'Rejected']
    )

    rejection_reason = serializers.CharField(
        required=False,
        allow_blank=True
    )

    def validate(self, data):

        if data['approval_status'] == 'Rejected':

            if not data.get('rejection_reason'):
                raise serializers.ValidationError({
                    'rejection_reason': 'Reason is required when rejecting a provider.'
                })

        return data
