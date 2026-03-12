"""
Crée des sources CMS initiales pour PCS / Port Data / Hydrologie.

Usage:
    python manage.py bootstrap_smart_port_sources
    python manage.py bootstrap_smart_port_sources --dry-run
"""

from __future__ import annotations

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.core.models import (
    HydrologyBulletin,
    HydrologyStationReading,
    PortCommunityRoleData,
    PortCommunityRoleKPI,
    PortCommunityWorkflowStep,
    PortDataDataset,
    PortDataSeriesPoint,
)


PCS_DEFAULT = {
    "armateur": {
        "label": "Espace armateur",
        "kpis": [
            {"label": "Escales prévues", "value": "12"},
            {"label": "Manifestes validés", "value": "34"},
            {"label": "Délai moyen", "value": "4h20"},
        ],
        "workflow": [
            "Soumettre le manifeste électronique",
            "Demander le créneau d'accostage",
            "Recevoir la validation interopérable Douane/PABPS/CFCO",
        ],
    },
    "chargeur": {
        "label": "Espace chargeur",
        "kpis": [
            {"label": "Expéditions actives", "value": "27"},
            {"label": "Barges suivies", "value": "9"},
            {"label": "Fiabilité ETA", "value": "96%"},
        ],
        "workflow": [
            "Créer un ordre d'expédition",
            "Suivre la cargaison en temps réel sur le corridor",
            "Déclencher la sortie marchandises avec preuve digitale",
        ],
    },
    "passager": {
        "label": "Espace passager",
        "kpis": [
            {"label": "Traversées du jour", "value": "18"},
            {"label": "Temps d'attente moyen", "value": "11 min"},
            {"label": "Billets électroniques", "value": "1 240"},
        ],
        "workflow": [
            "Consulter les traversées disponibles",
            "Réserver et payer en ligne",
            "Recevoir le QR d'embarquement sécurisé",
        ],
    },
}

PORT_DATA_DEFAULT = [
    {"year": 2022, "bois": 120, "hydrocarbures": 80, "vivriers": 65},
    {"year": 2023, "bois": 138, "hydrocarbures": 92, "vivriers": 73},
    {"year": 2024, "bois": 154, "hydrocarbures": 101, "vivriers": 88},
    {"year": 2025, "bois": 169, "hydrocarbures": 109, "vivriers": 96},
]

HYDROLOGY_DEFAULT = [
    {"station": "Brazzaville", "level": 2.1, "threshold": 2.0},
    {"station": "Mossaka", "level": 1.8, "threshold": 1.9},
    {"station": "Ouesso", "level": 1.5, "threshold": 1.7},
    {"station": "Impfondo", "level": 2.0, "threshold": 1.8},
]


class Command(BaseCommand):
    help = "Initialise les sources CMS Smart Port (PCS / Port Data / Hydrologie)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Affiche les opérations sans modifier la base.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]

        if dry_run:
            self.stdout.write(self.style.WARNING("[dry-run] Bootstrap Smart Port simulé."))
            self.stdout.write(f"PCS rôles: {', '.join(PCS_DEFAULT.keys())}")
            self.stdout.write(f"Port Data points: {len(PORT_DATA_DEFAULT)}")
            self.stdout.write(f"Hydrologie stations: {len(HYDROLOGY_DEFAULT)}")
            return

        with transaction.atomic():
            self._bootstrap_pcs()
            self._bootstrap_port_data()
            self._bootstrap_hydrology()

        self.stdout.write(self.style.SUCCESS("Sources CMS Smart Port initialisées."))

    def _bootstrap_pcs(self) -> None:
        for role, payload in PCS_DEFAULT.items():
            role_data, _ = PortCommunityRoleData.objects.get_or_create(
                role=role,
                defaults={
                    "label": payload["label"],
                    "is_active": True,
                    "source_note": "Données de démarrage CMS",
                },
            )
            role_data.label = payload["label"]
            role_data.is_active = True
            role_data.source_note = "Données de démarrage CMS"
            role_data.save()

            PortCommunityRoleKPI.objects.filter(role_data=role_data).delete()
            PortCommunityWorkflowStep.objects.filter(role_data=role_data).delete()

            for index, kpi in enumerate(payload["kpis"]):
                PortCommunityRoleKPI.objects.create(
                    role_data=role_data,
                    label=kpi["label"],
                    value=kpi["value"],
                    sort_order=index,
                )
            for index, step in enumerate(payload["workflow"]):
                PortCommunityWorkflowStep.objects.create(
                    role_data=role_data,
                    step=step,
                    sort_order=index,
                )

    def _bootstrap_port_data(self) -> None:
        dataset, _ = PortDataDataset.objects.get_or_create(
            title="Observatoire économique PABPS (CMS)",
            defaults={
                "is_active": True,
                "source": "PABPS - Observatoire économique (CMS interne)",
                "unit": "kilo-tonnes",
            },
        )

        PortDataDataset.objects.exclude(pk=dataset.pk).update(is_active=False)
        dataset.is_active = True
        dataset.source = "PABPS - Observatoire économique (CMS interne)"
        dataset.unit = "kilo-tonnes"
        dataset.save()

        PortDataSeriesPoint.objects.filter(dataset=dataset).delete()
        for index, row in enumerate(PORT_DATA_DEFAULT):
            PortDataSeriesPoint.objects.create(
                dataset=dataset,
                year=row["year"],
                bois=row["bois"],
                hydrocarbures=row["hydrocarbures"],
                vivriers=row["vivriers"],
                sort_order=index,
            )

    def _bootstrap_hydrology(self) -> None:
        bulletin, _ = HydrologyBulletin.objects.get_or_create(
            title="Bulletin hydrologique PABPS (CMS)",
            defaults={
                "is_active": True,
                "source": "PABPS - Observatoire hydrologique (CMS interne)",
                "vigilance_margin": 0.20,
            },
        )

        HydrologyBulletin.objects.exclude(pk=bulletin.pk).update(is_active=False)
        bulletin.is_active = True
        bulletin.source = "PABPS - Observatoire hydrologique (CMS interne)"
        bulletin.vigilance_margin = 0.20
        bulletin.save()

        HydrologyStationReading.objects.filter(bulletin=bulletin).delete()
        for index, row in enumerate(HYDROLOGY_DEFAULT):
            HydrologyStationReading.objects.create(
                bulletin=bulletin,
                station=row["station"],
                level=row["level"],
                threshold=row["threshold"],
                sort_order=index,
            )
