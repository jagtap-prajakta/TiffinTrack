
from datetime import timedelta, time

from django.utils import timezone
from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from accounts.models import User
from providers.models import Provider
from meals.models import MealPlan
from .models import Enrollment, EnrollmentMeal, MealCancellationRequest
from notifications.models import Notification


class MealCancellationTests(APITestCase):

    def setUp(self):

        # Create student
        self.student = User.objects.create_user(
            email='student@test.com',
            password='Student@123',
            role='Student'
        )

        # Create approved provider
        self.provider_user = User.objects.create_user(
            email='provider@test.com',
            password='Provider@123',
            role='Provider'
        )

        self.provider = Provider.objects.create(
            user=self.provider_user,
            business_name='Test Tiffin Service',
            address='Pune',
            area='Swargate',
            approval_status='Approved'
        )

        # Create meal plan
        self.meal_plan = MealPlan.objects.create(
            provider=self.provider,
            name='Monthly Plan',
            duration_type='Monthly',
            price=3000,
            breakfast_price=30,
            lunch_price=50,
            dinner_price=50,
            includes_breakfast=True,
            includes_lunch=True,
            includes_dinner=True
        )

        today = timezone.localdate()

        # Create enrollment
        self.enrollment = Enrollment.objects.create(
            student=self.student,
            meal_plan=self.meal_plan,
            start_date=today - timedelta(days=5),
            end_date=today + timedelta(days=30)
        )

        # Today's meal for emergency cancellation
        self.today_meal = EnrollmentMeal.objects.create(
            enrollment=self.enrollment,
            date=today,
            meal_type='Lunch',
            price=50,
            status='Scheduled'
        )

        # Future meal for normal skip
        self.future_meal = EnrollmentMeal.objects.create(
            enrollment=self.enrollment,
            date=today + timedelta(days=2),
            meal_type='Breakfast',
            price=30,
            status='Scheduled'
        )

    # 1. Student can request emergency cancellation
    def test_emergency_cancellation_request(self):

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_emergency_cancellation',
            args=[self.today_meal.id]
        )

        response = self.client.post(
            url,
            {'reason': 'Medical emergency'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.today_meal.refresh_from_db()

        self.assertEqual(self.today_meal.status, 'Scheduled')

        self.assertTrue(
            MealCancellationRequest.objects.filter(
                meal=self.today_meal,
                status='Pending'
            ).exists()
        )

        self.assertTrue(
            Notification.objects.filter(
                recipient=self.provider_user
            ).exists()
        )

    # 2. Emergency cancellation requires a reason
    def test_emergency_cancellation_without_reason(self):

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_emergency_cancellation',
            args=[self.today_meal.id]
        )

        response = self.client.post(
            url,
            {'reason': '   '},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 3. Duplicate pending request should be rejected
    def test_duplicate_emergency_request(self):

        MealCancellationRequest.objects.create(
            meal=self.today_meal,
            request_type='Emergency',
            status='Pending',
            reason='First request'
        )

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_emergency_cancellation',
            args=[self.today_meal.id]
        )

        response = self.client.post(
            url,
            {'reason': 'Second request'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 4. Provider approves emergency request
    def test_provider_approves_cancellation(self):

        cancellation = MealCancellationRequest.objects.create(
            meal=self.today_meal,
            request_type='Emergency',
            status='Pending',
            reason='Emergency'
        )

        self.client.force_authenticate(user=self.provider_user)

        url = reverse(
            'provider_cancellation_review',
            args=[cancellation.id]
        )

        response = self.client.patch(
            url,
            {'status': 'Approved'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.today_meal.refresh_from_db()
        cancellation.refresh_from_db()

        self.assertEqual(self.today_meal.status, 'Skipped')
        self.assertEqual(cancellation.status, 'Approved')

    # 5. Provider rejects emergency request
    def test_provider_rejects_cancellation(self):

        cancellation = MealCancellationRequest.objects.create(
            meal=self.today_meal,
            request_type='Emergency',
            status='Pending',
            reason='Emergency'
        )

        self.client.force_authenticate(user=self.provider_user)

        url = reverse(
            'provider_cancellation_review',
            args=[cancellation.id]
        )

        response = self.client.patch(
            url,
            {
                'status': 'Rejected',
                'provider_response': 'Meal preparation already completed.'
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.today_meal.refresh_from_db()
        cancellation.refresh_from_db()

        self.assertEqual(self.today_meal.status, 'Scheduled')
        self.assertEqual(cancellation.status, 'Rejected')

    # 6. Provider rejection requires a reason
    def test_rejection_without_reason(self):

        cancellation = MealCancellationRequest.objects.create(
            meal=self.today_meal,
            request_type='Emergency',
            status='Pending',
            reason='Emergency'
        )

        self.client.force_authenticate(user=self.provider_user)

        url = reverse(
            'provider_cancellation_review',
            args=[cancellation.id]
        )

        response = self.client.patch(
            url,
            {
                'status': 'Rejected',
                'provider_response': ''
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 7. Student cannot cancel another student's meal
    def test_student_cannot_cancel_another_students_meal(self):

        another_student = User.objects.create_user(
            email='another@test.com',
            password='Student@123',
            role='Student'
        )

        self.client.force_authenticate(user=another_student)

        url = reverse(
            'student_emergency_cancellation',
            args=[self.today_meal.id]
        )

        response = self.client.post(
            url,
            {'reason': 'Emergency'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    # 8. Unapproved provider cannot review requests
    def test_unapproved_provider_cannot_review(self):

        unapproved_user = User.objects.create_user(
            email='pending@test.com',
            password='Provider@123',
            role='Provider'
        )

        Provider.objects.create(
            user=unapproved_user,
            business_name='Pending Service',
            address='Pune',
            area='Camp',
            approval_status='Pending'
        )

        cancellation = MealCancellationRequest.objects.create(
            meal=self.today_meal,
            request_type='Emergency',
            status='Pending',
            reason='Emergency'
        )

        self.client.force_authenticate(user=unapproved_user)

        url = reverse(
            'provider_cancellation_review',
            args=[cancellation.id]
        )

        response = self.client.patch(
            url,
            {'status': 'Approved'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    # 9. Emergency cancellation is only allowed for today's meals
    def test_emergency_cancellation_for_future_meal(self):

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_emergency_cancellation',
            args=[self.future_meal.id]
        )

        response = self.client.post(
            url,
            {'reason': 'Emergency'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


    # 10. Student can skip a future meal before cutoff
    def test_normal_skip_before_cutoff(self):

        self.provider.breakfast_cutoff_time = time(23, 59)
        self.provider.save()

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_meal_skip',
            args=[self.future_meal.id]
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.future_meal.refresh_from_db()

        self.assertEqual(self.future_meal.status, 'Skipped')

        self.assertTrue(
            MealCancellationRequest.objects.filter(
                meal=self.future_meal,
                request_type='Normal',
                status='Approved'
            ).exists()
        )

   
    # 11. Student cannot skip after cutoff
    def test_normal_skip_after_cutoff(self):

        self.provider.breakfast_cutoff_time = time(0, 1)
        self.provider.save()

        # Set meal date to tomorrow
        self.future_meal.date = timezone.localdate() + timedelta(days=1)
        self.future_meal.save()

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_meal_skip',
            args=[self.future_meal.id]
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


    # 12. Student cannot normally skip today's meal
    def test_normal_skip_today_meal(self):

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_meal_skip',
            args=[self.today_meal.id]
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 13. Student cannot skip an already served meal
    def test_normal_skip_served_meal(self):

        self.future_meal.status = 'Served'
        self.future_meal.save()

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_meal_skip',
            args=[self.future_meal.id]
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 14. Student cannot skip an already skipped meal
    def test_normal_skip_already_skipped_meal(self):

        self.future_meal.status = 'Skipped'
        self.future_meal.save()

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_meal_skip',
            args=[self.future_meal.id]
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # 15. Student cannot skip when a cancellation is pending
    def test_normal_skip_with_pending_cancellation(self):

        MealCancellationRequest.objects.create(
            meal=self.future_meal,
            request_type='Emergency',
            status='Pending',
            reason='Pending emergency request'
        )

        self.client.force_authenticate(user=self.student)

        url = reverse(
            'student_meal_skip',
            args=[self.future_meal.id]
        )

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
