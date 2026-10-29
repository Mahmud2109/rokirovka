from django.db import migrations, models


def copy_year(apps, schema_editor):
    for game in apps.get_model("archive", "MasterGame").objects.all():
        game.year = game.date.year if game.date else None
        game.save(update_fields=["year"])


class Migration(migrations.Migration):
    dependencies = [("archive", "0002_player_details_worldratinglist")]

    operations = [
        migrations.AlterField(
            model_name="mastergame", name="date", field=models.DateField(blank=True, null=True)
        ),
        migrations.AddField(
            model_name="mastergame", name="year", field=models.PositiveSmallIntegerField(blank=True, null=True)
        ),
        migrations.AddField(
            model_name="mastergame", name="details", field=models.JSONField(blank=True, default=dict)
        ),
        migrations.RunPython(copy_year, migrations.RunPython.noop),
    ]
