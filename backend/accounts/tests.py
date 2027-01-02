from django.test import TestCase

# Create your tests here.

from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from .models import User
from providers.models import Provider


class RegistrationTests(APITestCase):

    def setUp(self):
        self.register_url = reverse('register')

    # 1. Student registration should work
    def test_student_registration(self):

        data = {
            'first_name': 'Prajakta',
            'last_name': 'Jagtap',
            'email': 'student@test.com',
            'password': 'Student@123',
            'phone': '9876543210',
            'role': 'Student'
        }

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            User.objects.filter(email='student@test.com').exists()
        )

    # 2. Provider registration should work
    def test_provider_registration(self):

        data = {
            'first_name': 'Rahul',
            'last_name': 'Patil',
            'email': 'provider@test.com',
            'password': 'Provider@123',
            'phone': '9876543211',
            'role': 'Provider',
            'business_name': 'Rahul Tiffin Service',
            'address': 'Pune',
            'area': 'Swargate',
            'description': 'Homemade food'
        }

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = User.objects.get(email='provider@test.com')

        self.assertTrue(
            Provider.objects.filter(user=user).exists()
        )

    # 3. New provider should be pending approval
    def test_provider_pending_approval(self):

        data = {
            'first_name': 'Rahul',
            'email': 'pending@test.com',
            'password': 'Provider@123',
            'phone': '9876543212',
            'role': 'Provider',
            'business_name': 'Food Service',
            'address': 'Pune',
            'area': 'Camp'
        }

        self.client.post(self.register_url, data, format='json')

        user = User.objects.get(email='pending@test.com')
        provider = Provider.objects.get(user=user)

        self.assertEqual(provider.approval_status, 'Pending')

    # 4. Duplicate email should be rejected
    def test_duplicate_email_registration(self):

        data = {
            'first_name': 'Student',
            'email': 'duplicate@test.com',
            'password': 'Student@123',
            'phone': '9876543213',
            'role': 'Student'
        }

        self.client.post(self.register_url, data, format='json')

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 5. Invalid phone number should be rejected
    def test_invalid_phone_number(self):

        data = {
            'first_name': 'Student',
            'email': 'phone@test.com',
            'password': 'Student@123',
            'phone': '12345',
            'role': 'Student'
        }

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 6. Password should be stored in hashed form
    def test_password_is_hashed(self):

        password = 'Student@123'

        data = {
            'first_name': 'Student',
            'email': 'password@test.com',
            'password': password,
            'phone': '9876543214',
            'role': 'Student'
        }

        self.client.post(self.register_url, data, format='json')

        user = User.objects.get(email='password@test.com')

        self.assertNotEqual(user.password, password)
        self.assertTrue(user.check_password(password))

    # 7. Admin role registration should be rejected
    def test_admin_registration_not_allowed(self):

        data = {
            'first_name': 'Admin',
            'email': 'admin@test.com',
            'password': 'Admin@123',
            'phone': '9876543215',
            'role': 'Admin'
        }

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 8. Provider registration without business details should fail
    def test_provider_missing_business_details(self):

        data = {
            'first_name': 'Provider',
            'email': 'incomplete@test.com',
            'password': 'Provider@123',
            'phone': '9876543216',
            'role': 'Provider'
        }

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 9. Short password should be rejected
    def test_short_password(self):

        data = {
            'first_name': 'Student',
            'email': 'short@test.com',
            'password': '123',
            'phone': '9876543217',
            'role': 'Student'
        }

        response = self.client.post(
            self.register_url, data, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
