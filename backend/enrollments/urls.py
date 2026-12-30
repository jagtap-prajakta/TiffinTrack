
from django.urls import path

from .views import (
    EnrollmentListCreateView,
    EnrollmentDetailView,
    StudentMealListView
)


urlpatterns = [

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

    path(
        'student/my-meals/',
        StudentMealListView.as_view(),
        name='student_meals'
    ),
]
