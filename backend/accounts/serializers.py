'''
What is a serializer?

A serializer converts Django model data into JSON responses and validates incoming JSON data.

For example, when someone registers, it checks the submitted information and creates the user in MySQL. The password is hashed by Django; it is not stored as plain text.
'''



from rest_framework import serializers
from .models import User


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'password',
            'role'
        ]

    def validate_role(self, value):
        if value not in ['Student', 'Provider']:
            raise serializers.ValidationError(
                'You can register only as Student or Provider.'
            )

        return value

    def create(self, validated_data):

        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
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
            'role'
        ]