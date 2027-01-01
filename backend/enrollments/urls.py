
from django.urls import path

from .views import (
    EnrollmentListCreateView,
    EnrollmentDetailView,
    StudentMealListView,
    StudentMealSkipView,
    StudentEmergencyCancellationView,
    ProviderCancellationRequestListView,
    ProviderCancellationReviewView,
    ProviderMarkMealServedView,
    ProviderMealListView
)


urlpatterns = [

    # Student enrollments
    path(
        'student/enrollments/',
        EnrollmentListCreateView.as_view(),
        name='student_enrollments'
    ),

    path(
        'student/enrollments/<int:pk>/',
        EnrollmentDetailView.as_view(),
        name='student_enrollment_detail'
    ),

    # Student meals
    path(
        'student/my-meals/',
        StudentMealListView.as_view(),
        name='student_meals'
    ),

    # Normal meal skip
    path(
        'student/my-meals/<int:pk>/skip/',
        StudentMealSkipView.as_view(),
        name='student_meal_skip'
    ),

    # Emergency cancellation
    path(
        'student/my-meals/<int:pk>/emergency-cancellation/',
        StudentEmergencyCancellationView.as_view(),
        name='student_emergency_cancellation'
    ),

    # Provider cancellation requests
    path(
        'provider/cancellation-requests/',
        ProviderCancellationRequestListView.as_view(),
        name='provider_cancellation_requests'
    ),

    path(
        'provider/cancellation-requests/<int:pk>/review/',
        ProviderCancellationReviewView.as_view(),
        name='provider_cancellation_review'
    ),

    # Provider marks a meal as served
    path(
        'provider/meals/<int:pk>/served/',
        ProviderMarkMealServedView.as_view(),
        name='provider_mark_meal_served'
    ),

    path(
        'provider/meals/',
        ProviderMealListView.as_view(),
        name='provider_meals'
    ),
]
