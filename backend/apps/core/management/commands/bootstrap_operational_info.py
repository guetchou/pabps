"""
Crée un jeu de données initial pour l'information operationnelle.

Usage:
    python manage.py bootstrap_operational_info
    python manage.py bootstrap_operational_info --dry-run
"""

from __future__ import annotations

from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.core.models import PassengerCarrier, VesselMovement


class Command(BaseCommand):
    help = "Initialise les snippets voyageurs et suivi-bateaux avec des donnees de demarrage."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Affiche les operations sans modifier la base.",
        )

    def handle(self, *args, **options):
        if options["dry_run"]:
            self.stdout.write(self.style.WARNING("[dry-run] Bootstrap information operationnelle simule."))
            self.stdout.write("Compagnies: 3")
            self.stdout.write("Rotations: 5")
            return

        with transaction.atomic():
            now = timezone.now()
            today = timezone.localdate()
            self._bootstrap_carriers(now, today)
            self._bootstrap_vessel_movements(now)

        self.stdout.write(self.style.SUCCESS("Information operationnelle initialisee."))

    def _bootstrap_carriers(self, now, today) -> None:
        carriers = [
            {
                "name": "Trans Congo River",
                "service_type": "traversee",
                "route": "Brazzaville <-> Kinshasa",
                "license_reference": "AGR-TCR-2026-014",
                "contact_phone": "+242 06 611 22 33",
                "contact_email": "operations@transcongoriver.cg",
                "emergency_phone": "+242 06 999 10 10",
                "operating_days": "Lun-Dim 05h30-21h00",
                "service_area": "Beach Brazzaville, Beach Ngobila",
                "validity_start": today - timedelta(days=120),
                "validity_end": today + timedelta(days=180),
                "last_verified_at": now - timedelta(days=2),
                "update_channel": "operations",
                "data_confidence": "confirmee",
                "safety_note": "Controle surcharge et verification gilets avant embarquement.",
                "display_order": 1,
                "is_active": True,
            },
            {
                "name": "Fluvial Express Nord",
                "service_type": "interieur",
                "route": "Brazzaville <-> Mossaka",
                "license_reference": "AGR-FEN-2025-028",
                "contact_phone": "+242 05 701 44 88",
                "contact_email": "contact@fluvialexpress.cg",
                "emergency_phone": "+242 05 701 44 89",
                "operating_days": "Mar-Sam 07h00-17h00",
                "service_area": "Brazzaville, Ngabe, Mossaka",
                "validity_start": today - timedelta(days=250),
                "validity_end": today + timedelta(days=18),
                "last_verified_at": now - timedelta(days=14),
                "update_channel": "cms",
                "data_confidence": "verifiee",
                "safety_note": "Inspection technique hebdomadaire et embarquement prioritaire des passagers enregistres.",
                "display_order": 2,
                "is_active": True,
            },
            {
                "name": "Cuvette Mobilite",
                "service_type": "mixte",
                "route": "Makoua <-> Impfondo",
                "license_reference": "AGR-CM-2025-011",
                "contact_phone": "+242 04 520 77 10",
                "contact_email": "infos@cuvettemobilite.cg",
                "emergency_phone": "",
                "operating_days": "Selon programmation hebdomadaire",
                "service_area": "Makoua, Ouesso, Impfondo",
                "validity_start": today - timedelta(days=300),
                "validity_end": today - timedelta(days=10),
                "last_verified_at": now - timedelta(days=45),
                "update_channel": "operator",
                "data_confidence": "indicative",
                "safety_note": "Dossier a recontroler avant nouvelle programmation commerciale.",
                "display_order": 3,
                "is_active": True,
            },
        ]

        for payload in carriers:
            carrier, created = PassengerCarrier.objects.update_or_create(
                name=payload["name"],
                defaults=payload,
            )
            action = "cree" if created else "mis a jour"
            self.stdout.write(self.style.SUCCESS(f"Compagnie {carrier.name} {action}."))

    def _bootstrap_vessel_movements(self, now) -> None:
        movements = [
            {
                "vessel_name": "M/B Aube du Fleuve",
                "route": "Brazzaville <-> Kinshasa",
                "board_view": "departure",
                "service_mode": "passagers",
                "departure_port": "Beach Brazzaville",
                "arrival_port": "Beach Ngobila",
                "scheduled_departure": now + timedelta(minutes=15),
                "estimated_departure": now + timedelta(minutes=25),
                "scheduled_arrival": now + timedelta(hours=1),
                "estimated_arrival": now + timedelta(hours=1, minutes=10),
                "commercial_status": "embarquement_en_cours",
                "status": "a_quai",
                "cargo_notes": "Embarquement passagers prioritaire.",
                "status_note": "Controle surete termine, embarquement en cours.",
                "operator": "Trans Congo River",
                "last_reported_at": now - timedelta(minutes=18),
                "update_channel": "ops_desk",
                "data_confidence": "confirmee",
                "alert_level": "normal",
                "is_active": True,
            },
            {
                "vessel_name": "Barge Mossaka 7",
                "route": "Brazzaville <-> Mossaka",
                "board_view": "departure",
                "service_mode": "mixte",
                "departure_port": "Port Public de Brazzaville",
                "arrival_port": "Port de Mossaka",
                "scheduled_departure": now - timedelta(hours=2),
                "estimated_departure": now - timedelta(hours=1, minutes=30),
                "actual_departure": now - timedelta(hours=1, minutes=22),
                "scheduled_arrival": now + timedelta(hours=5, minutes=20),
                "estimated_arrival": now + timedelta(hours=6),
                "commercial_status": "embarquement_clos",
                "status": "demarre",
                "cargo_notes": "Fret mixte et passagers declares.",
                "status_note": "Progression nominale, prochain point radio attendu dans 45 min.",
                "operator": "Fluvial Express Nord",
                "last_reported_at": now - timedelta(minutes=55),
                "update_channel": "radio",
                "data_confidence": "verifiee",
                "alert_level": "attention",
                "is_active": True,
            },
            {
                "vessel_name": "Vedette Ngabe",
                "route": "Brazzaville <-> Ngabe",
                "board_view": "departure",
                "service_mode": "passagers",
                "departure_port": "Beach Brazzaville",
                "arrival_port": "Ngabe",
                "scheduled_departure": now + timedelta(hours=1, minutes=10),
                "estimated_departure": now + timedelta(hours=2, minutes=5),
                "scheduled_arrival": now + timedelta(hours=4, minutes=40),
                "estimated_arrival": now + timedelta(hours=5, minutes=15),
                "commercial_status": "annule",
                "status": "programme",
                "cargo_notes": "Rotation suspendue avant replanification.",
                "status_note": "Rotation annulee pour indisponibilite d'equipage. Reprogrammation en cours.",
                "operator": "Fluvial Express Nord",
                "last_reported_at": now - timedelta(hours=2, minutes=40),
                "update_channel": "operator",
                "data_confidence": "indicative",
                "alert_level": "urgent",
                "is_active": True,
            },
            {
                "vessel_name": "River Shuttle Mbamu",
                "route": "Kinshasa <-> Brazzaville",
                "board_view": "arrival",
                "service_mode": "passagers",
                "departure_port": "Beach Ngobila",
                "arrival_port": "Beach Brazzaville",
                "scheduled_departure": now - timedelta(hours=1, minutes=5),
                "actual_departure": now - timedelta(minutes=58),
                "scheduled_arrival": now + timedelta(minutes=5),
                "estimated_arrival": now + timedelta(minutes=18),
                "commercial_status": "retarde",
                "status": "en_route",
                "cargo_notes": "Arrivee passagers avec passage prioritaire du terminal international.",
                "status_note": "Retard de rotation lie a l'encombrement d'accostage cote Ngobila.",
                "operator": "Trans Congo River",
                "last_reported_at": now - timedelta(minutes=12),
                "update_channel": "radio",
                "data_confidence": "confirmee",
                "alert_level": "attention",
                "is_active": True,
            },
            {
                "vessel_name": "Express Cuvette",
                "route": "Makoua <-> Impfondo",
                "board_view": "arrival",
                "service_mode": "mixte",
                "departure_port": "Makoua",
                "arrival_port": "Impfondo",
                "scheduled_departure": now - timedelta(hours=6, minutes=30),
                "actual_departure": now - timedelta(hours=6, minutes=10),
                "scheduled_arrival": now - timedelta(hours=2, minutes=30),
                "estimated_arrival": now - timedelta(hours=2, minutes=5),
                "actual_arrival": now - timedelta(hours=1, minutes=50),
                "status": "arrive",
                "cargo_notes": "Debarquement termine.",
                "status_note": "Fiche a cloturer apres confirmation finale du quai.",
                "operator": "Cuvette Mobilite",
                "last_reported_at": now - timedelta(hours=4, minutes=15),
                "update_channel": "ops_desk",
                "data_confidence": "verifiee",
                "alert_level": "attention",
                "is_active": True,
            },
        ]

        for payload in movements:
            movement, created = VesselMovement.objects.update_or_create(
                vessel_name=payload["vessel_name"],
                defaults=payload,
            )
            action = "cree" if created else "mis a jour"
            self.stdout.write(self.style.SUCCESS(f"Rotation {movement.vessel_name} {action}."))
