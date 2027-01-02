
import datetime
from django.db import migrations, models


def copy_old_cutoff_times(apps, schema_editor):
    Provider = apps.get_model('providers', 'Provider')
    database = schema_editor.connection.alias

    for provider in Provider.objects.using(database).all().iterator():
        provider.breakfast_cutoff_time = provider.skip_cutoff_time
        provider.lunch_cutoff_time = provider.skip_cutoff_time
        provider.dinner_cutoff_time = provider.skip_cutoff_time

        provider.save(update_fields=[
            'breakfast_cutoff_time',
            'lunch_cutoff_time',
            'dinner_cutoff_time'
        ])


def restore_old_cutoff_time(apps, schema_editor):
    Provider = apps.get_model('providers', 'Provider')
    database = schema_editor.connection.alias

    for provider in Provider.objects.using(database).all().iterator():
        provider.skip_cutoff_time = provider.breakfast_cutoff_time
        provider.save(update_fields=['skip_cutoff_time'])


class Migration(migrations.Migration):

    dependencies = [
        ('providers', '0003_provider_skip_cutoff_time'),
    ]

    operations = [
        migrations.AddField(
            model_name='provider',
            name='breakfast_cutoff_time',
            field=models.TimeField(default=datetime.time(7, 0)),
        ),
        migrations.AddField(
            model_name='provider',
            name='lunch_cutoff_time',
            field=models.TimeField(default=datetime.time(10, 0)),
        ),
        migrations.AddField(
            model_name='provider',
            name='dinner_cutoff_time',
            field=models.TimeField(default=datetime.time(16, 0)),
        ),
        migrations.RunPython(
            copy_old_cutoff_times,
            restore_old_cutoff_time
        ),
        migrations.RemoveField(
            model_name='provider',
            name='skip_cutoff_time',
        ),
    ]
