
from django.urls import path

from .views import (
    MealPlanListCreateView,
    MealPlanDetailView,
    StudentMealPlanListView,
    DailyMenuListCreateView,
    DailyMenuDetailView,
    WeeklyMenuListCreateView,
    WeeklyMenuDetailView,
    ProviderHolidayListCreateView,
    ProviderHolidayDetailView,
    StudentDailyMenuListView
)


urlpatterns = [

    # Meal plans
    path(
        'provider/meal-plans/',
        MealPlanListCreateView.as_view(),
        name='meal_plan_list'
    ),

    path(
        'provider/meal-plans/<int:pk>/',
        MealPlanDetailView.as_view(),
        name='meal_plan_detail'
    ),

    # Daily menus
    path(
        'provider/daily-menus/',
        DailyMenuListCreateView.as_view(),
        name='daily_menu_list'
    ),

    path(
        'provider/daily-menus/<int:pk>/',
        DailyMenuDetailView.as_view(),
        name='daily_menu_detail'
    ),

        # Weekly menus
    path(
        'provider/weekly-menus/',
        WeeklyMenuListCreateView.as_view(),
        name='weekly_menu_list'
    ),

    path(
        'provider/weekly-menus/<int:pk>/',
        WeeklyMenuDetailView.as_view(),
        name='weekly_menu_detail'
    ),

    # Provider holidays
    path(
        'provider/holidays/',
        ProviderHolidayListCreateView.as_view(),
        name='holiday_list'
    ),

    path(
        'provider/holidays/<int:pk>/',
        ProviderHolidayDetailView.as_view(),
        name='holiday_detail'
    ),

    # Student meal plans
    path(
        'student/meal-plans/',
            StudentMealPlanListView.as_view(),
    name='student_meal_plan_list'
    ),

    path(
    'student/daily-menus/',
    StudentDailyMenuListView.as_view(),
    name='student_daily_menu_list'
),
]
