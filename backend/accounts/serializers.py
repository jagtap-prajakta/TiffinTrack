'''
What is a serializer?

A serializer converts Django model data into JSON responses and validates incoming JSON data.

For example, when someone registers, it checks the submitted information and creates the user in MySQL. The password is hashed by Django; it is not stored as plain text.
'''



from rest_framework import serializers
from django.db import transaction

from .models import User
from providers.models import Provider


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    phone = serializers.RegexField(
        regex=r'^[0-9]{10,15}$'
    )

    business_name = serializers.CharField(
        required=False
    )

    address = serializers.CharField(
        required=False
    )

    area = serializers.CharField(
        required=False
    )

    description = serializers.CharField(
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User

        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'password',
            'phone',
            'role',
            'business_name',
            'address',
            'area',
            'description'
        ]

    def validate_role(self, value):

        if value not in ['Student', 'Provider']:
            raise serializers.ValidationError(
                'You can register only as Student or Provider.'
            )

        return value

    def validate(self, data):

        if data.get('role') == 'Provider':

            required_fields = [
                'business_name',
                'address',
                'area'
            ]

            for field in required_fields:

                if not data.get(field):
                    raise serializers.ValidationError({
                        field: 'This field is required for Provider registration.'
                    })

        return data

    @transaction.atomic
    def create(self, validated_data):

        business_name = validated_data.pop(
            'business_name', None
        )

        address = validated_data.pop(
            'address', None
        )

        area = validated_data.pop(
            'area', None
        )

        description = validated_data.pop(
            'description', ''
        )

        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        if user.role == 'Provider':

            Provider.objects.create(
                user=user,
                business_name=business_name,
                address=address,
                area=area,
                description=description,
                approval_status='Pending'
            )

        return user


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'phone',
            'role'
        ]
