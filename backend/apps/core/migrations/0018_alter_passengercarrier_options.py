from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0017_alter_navigationitem_layout_type_and_more"),
    ]

    operations = [
        migrations.AlterModelOptions(
            name="passengercarrier",
            options={
                "ordering": ["display_order", "name"],
                "verbose_name": "Trafic fluvial — Compagnie",
                "verbose_name_plural": "Trafic fluvial — Compagnies",
            },
        ),
    ]
