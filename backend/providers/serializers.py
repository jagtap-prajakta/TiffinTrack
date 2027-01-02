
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

class ProviderProfileSerializer(serializers.ModelSerializer):

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    phone = serializers.RegexField(
        regex=r'^\d{10,15}$',
        source='user.phone'
    )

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
            'breakfast_cutoff_time',
            'lunch_cutoff_time',
            'dinner_cutoff_time',
            'approval_status',
            'rejection_reason',
            'created_at'
            
        ]

        read_only_fields = [
            'id',
            'approval_status',
            'rejection_reason',
            'created_at'
        ]

    def update(self, instance, validated_data):

        user_data = validated_data.pop('user', {})

        for field, value in validated_data.items():
            setattr(instance, field, value)

        if 'phone' in user_data:
            instance.user.phone = user_data['phone']
            instance.user.save(update_fields=['phone'])

        instance.save()

        return instance