
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Enrollment, EnrollmentMeal
from .serializers import (
    EnrollmentSerializer,
    EnrollmentMealSerializer
)
from .permissions import IsStudentUser


class EnrollmentListCreateView(generics.ListCreateAPIView):

    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated, IsStudentUser]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user
        ).select_related(
            'meal_plan',
            'meal_plan__provider'
        )


class EnrollmentDetailView(generics.RetrieveAPIView):

    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated, IsStudentUser]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user
        ).select_related(
            'meal_plan',
            'meal_plan__provider'
        )


class StudentMealListView(generics.ListAPIView):

    serializer_class = EnrollmentMealSerializer
    permission_classes = [IsAuthenticated, IsStudentUser]

    def get_queryset(self):

        queryset = EnrollmentMeal.objects.filter(
            enrollment__student=self.request.user
        )

        date = self.request.query_params.get('date')

        if date:
            queryset = queryset.filter(date=date)

        return queryset
