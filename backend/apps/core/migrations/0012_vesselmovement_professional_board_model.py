from django.db import migrations, models


def forwards(apps, schema_editor):
    VesselMovement = apps.get_model("core", "VesselMovement")

    status_map = {
        "en_attente": "programme",
    }

    for movement in VesselMovement.objects.all():
        if movement.status in status_map:
            movement.status = status_map[movement.status]
        if movement.status == "arrive":
            movement.board_view = "arrival"
        movement.save(update_fields=["status", "board_view"])


def backwards(apps, schema_editor):
    VesselMovement = apps.get_model("core", "VesselMovement")

    status_map = {
        "programme": "en_attente",
    }

    for movement in VesselMovement.objects.all():
        if movement.status in status_map:
            movement.status = status_map[movement.status]
            movement.save(update_fields=["status"])


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0011_passengercarrier_operational_fields_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="vesselmovement",
            name="actual_arrival",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Arrivée réelle"),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="actual_departure",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Départ réel"),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="board_view",
            field=models.CharField(
                choices=[("departure", "Départ"), ("arrival", "Arrivée")],
                default="departure",
                max_length=20,
                verbose_name="Vue tableau",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="commercial_status",
            field=models.CharField(
                blank=True,
                choices=[
                    ("prevu", "Prévu"),
                    ("embarquement_ouvert", "Embarquement ouvert"),
                    ("embarquement_en_cours", "Embarquement en cours"),
                    ("embarquement_clos", "Embarquement clos"),
                    ("retarde", "Retardé"),
                    ("annule", "Annulé"),
                ],
                max_length=32,
                verbose_name="Statut commercial",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="scheduled_arrival",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Arrivée prévue"),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="scheduled_departure",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Départ prévu"),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="service_mode",
            field=models.CharField(
                choices=[("passagers", "Passagers"), ("fret", "Fret"), ("mixte", "Mixte")],
                default="mixte",
                max_length=20,
                verbose_name="Type de service",
            ),
        ),
        migrations.RunPython(forwards, backwards),
        migrations.AlterField(
            model_name="vesselmovement",
            name="estimated_arrival",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Arrivée estimée"),
        ),
        migrations.AlterField(
            model_name="vesselmovement",
            name="estimated_departure",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Départ estimé"),
        ),
        migrations.AlterField(
            model_name="vesselmovement",
            name="status",
            field=models.CharField(
                choices=[
                    ("programme", "Programmé"),
                    ("a_quai", "À quai"),
                    ("pret_depart", "Prêt départ"),
                    ("demarre", "Démarré"),
                    ("en_route", "En route"),
                    ("arrive", "Arrivé"),
                    ("termine", "Terminé"),
                ],
                default="programme",
                max_length=20,
                verbose_name="Statut mouvement",
            ),
        ),
    ]
