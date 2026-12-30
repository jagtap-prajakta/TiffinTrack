
from rest_framework import serializers
from .models import MealPlan, DailyMenu, ProviderHoliday


class MealPlanSerializer(serializers.ModelSerializer):

    class Meta:
        model = MealPlan
        fields = [
            'id',
            'name',
            'description',
            'duration_type',
            'price',
            'includes_breakfast',
            'includes_lunch',
            'includes_dinner',
            'is_active',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at'
        ]

    def validate(self, data):

        breakfast = data.get(
            'includes_breakfast',
            getattr(self.instance, 'includes_breakfast', False)
        )

        lunch = data.get(
            'includes_lunch',
            getattr(self.instance, 'includes_lunch', False)
        )

        dinner = data.get(
            'includes_dinner',
            getattr(self.instance, 'includes_dinner', False)
        )

        if not (breakfast or lunch or dinner):
            raise serializers.ValidationError(
                'Select at least one meal type.'
            )

        return data


class DailyMenuSerializer(serializers.ModelSerializer):

    class Meta:
        model = DailyMenu
        fields = [
            'id',
            'date',
            'breakfast_available',
            'breakfast_menu',
            'lunch_available',
            'lunch_menu',
            'dinner_available',
            'dinner_menu',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at'
        ]

    def validate(self, data):

        meals = [
            ('breakfast_available', 'breakfast_menu'),
            ('lunch_available', 'lunch_menu'),
            ('dinner_available', 'dinner_menu')
        ]

        for available_field, menu_field in meals:

            available = data.get(
                available_field,
                getattr(self.instance, available_field, False)
            )

            menu = data.get(
                menu_field,
                getattr(self.instance, menu_field, '')
            )

            if available and not menu.strip():
                raise serializers.ValidationError({
                    menu_field: 'Enter the menu when this meal is available.'
                })

        request = self.context.get('request')

        if request:
            provider = request.user.provider_profile
            date = data.get('date', getattr(self.instance, 'date', None))

            if date and ProviderHoliday.objects.filter(
                provider=provider,
                date=date
            ).exists():
                raise serializers.ValidationError({
                    'date': 'A daily menu cannot be created on a provider holiday.'
                })

        return data


class ProviderHolidaySerializer(serializers.ModelSerializer):

    class Meta:
        model = ProviderHoliday
        fields = [
            'id',
            'date',
            'reason',
            'created_at'
        ]

        read_only_fields = ['id', 'created_at']
