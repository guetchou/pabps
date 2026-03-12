from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0010_sitesettings_contact_page_footer_cta_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="passengercarrier",
            name="data_confidence",
            field=models.CharField(
                choices=[
                    ("confirmee", "Confirmée"),
                    ("verifiee", "Vérifiée"),
                    ("indicative", "Indicative"),
                ],
                default="verifiee",
                max_length=20,
                verbose_name="Niveau de confiance",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="emergency_phone",
            field=models.CharField(
                blank=True,
                max_length=60,
                verbose_name="Téléphone d'urgence",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="last_verified_at",
            field=models.DateTimeField(
                blank=True,
                null=True,
                verbose_name="Dernière vérification",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="operating_days",
            field=models.CharField(
                blank=True,
                help_text="Ex: Lun-Sam 06h-18h",
                max_length=160,
                verbose_name="Jours / plages de desserte",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="service_area",
            field=models.CharField(
                blank=True,
                help_text="Ex: Brazzaville, Kinshasa, axe nord Congo",
                max_length=200,
                verbose_name="Zone desservie",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="update_channel",
            field=models.CharField(
                choices=[
                    ("cms", "Mise à jour CMS"),
                    ("operations", "Service opérations"),
                    ("operator", "Déclaration opérateur"),
                ],
                default="cms",
                max_length=20,
                verbose_name="Canal de mise à jour",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="validity_end",
            field=models.DateField(
                blank=True,
                null=True,
                verbose_name="Fin de validité / agrément",
            ),
        ),
        migrations.AddField(
            model_name="passengercarrier",
            name="validity_start",
            field=models.DateField(
                blank=True,
                null=True,
                verbose_name="Début de validité",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="alert_level",
            field=models.CharField(
                choices=[
                    ("normal", "Normal"),
                    ("attention", "Attention"),
                    ("urgent", "Urgent"),
                ],
                default="normal",
                max_length=20,
                verbose_name="Niveau d'alerte",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="data_confidence",
            field=models.CharField(
                choices=[
                    ("confirmee", "Confirmée"),
                    ("verifiee", "Vérifiée"),
                    ("indicative", "Indicative"),
                ],
                default="verifiee",
                max_length=20,
                verbose_name="Niveau de confiance",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="last_reported_at",
            field=models.DateTimeField(
                blank=True,
                null=True,
                verbose_name="Dernier pointage reçu",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="status_note",
            field=models.CharField(
                blank=True,
                max_length=255,
                verbose_name="Note opérationnelle",
            ),
        ),
        migrations.AddField(
            model_name="vesselmovement",
            name="update_channel",
            field=models.CharField(
                choices=[
                    ("ops_desk", "Poste opérations"),
                    ("radio", "Radio / quai"),
                    ("operator", "Déclaration opérateur"),
                ],
                default="ops_desk",
                max_length=20,
                verbose_name="Canal de mise à jour",
            ),
        ),
    ]
