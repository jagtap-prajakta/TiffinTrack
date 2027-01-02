
from rest_framework import serializers
from .models import MealPlan, DailyMenu, WeeklyMenu, ProviderHoliday

class MealPlanSerializer(serializers.ModelSerializer):

    class Meta:
        model = MealPlan
        fields = [
            'id',
            'name',
            'description',
            'duration_type',
            'price',
            'breakfast_price',
            'lunch_price',
            'dinner_price',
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

    def validate_price(self, value):
        if value is None or value < 0:
            raise serializers.ValidationError(
                'Plan price cannot be negative or empty.'
                )
        return value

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

        prices = {
            'breakfast_price': breakfast,
            'lunch_price': lunch,
            'dinner_price': dinner
        }

        for price_field, included in prices.items():

            price = data.get(
                price_field,
                getattr(self.instance, price_field, 0)
            )

            if price is None or price < 0:
                raise serializers.ValidationError({
                    price_field: 'Price cannot be negative or empty.'
                })

            if included and price <= 0:
                raise serializers.ValidationError({
                    price_field: 'Enter a price greater than zero for included meals.'
                })

        return data

class StudentMealPlanSerializer(serializers.ModelSerializer):

    provider_name = serializers.CharField(
        source='provider.business_name',
        read_only=True
    )

    provider_area = serializers.CharField(
        source='provider.area',
        read_only=True
    )

    class Meta:
        model = MealPlan
        fields = [
            'id',
            'provider_name',
            'provider_area',
            'name',
            'description',
            'duration_type',
            'price',
            'breakfast_price',
            'lunch_price',
            'dinner_price',
            'includes_breakfast',
            'includes_lunch',
            'includes_dinner',
        ]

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

class WeeklyMenuSerializer(serializers.ModelSerializer):

    class Meta:
        model = WeeklyMenu
        fields = [
            'id',
            'weekday',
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
