from django.db import migrations


SERVICE_TYPES = [
    {
        "code": "reservation_traversee",
        "title": "Réservation traversée",
        "description": "Réserver une traversée fluviale et déclarer les passagers.",
        "access_mode": "mixte",
        "allowed_roles": [],
        "sla_hours": 24,
        "required_documents": ["Pièce d'identité", "Référence voyage"],
    },
    {
        "code": "rdv_en_ligne",
        "title": "Rendez-vous en ligne",
        "description": "Prendre un rendez-vous avec les services opérationnels du PABPS.",
        "access_mode": "mixte",
        "allowed_roles": [],
        "sla_hours": 24,
        "required_documents": [],
    },
    {
        "code": "badge_acces_port",
        "title": "Demande badge d'accès au port",
        "description": "Demander un badge visiteur, temporaire ou prestataire.",
        "access_mode": "mixte",
        "allowed_roles": [],
        "sla_hours": 48,
        "required_documents": ["Pièce d'identité", "Lettre d'affectation"],
    },
    {
        "code": "demande_generale",
        "title": "Demande en ligne (autres)",
        "description": "Canal générique pour toute demande non couverte par les services dédiés.",
        "access_mode": "public",
        "allowed_roles": [],
        "sla_hours": 72,
        "required_documents": [],
    },
    {
        "code": "demande_accostage",
        "title": "Demande d'accostage",
        "description": "Soumettre une demande d'accostage pour un navire ou une barge.",
        "access_mode": "pro",
        "allowed_roles": ["admin", "armateur"],
        "sla_hours": 12,
        "required_documents": ["Certificat navire", "Plan de chargement"],
    },
    {
        "code": "manifeste_electronique",
        "title": "Manifeste électronique",
        "description": "Déposer un manifeste cargo via le Guichet Unique Fluvial.",
        "access_mode": "pro",
        "allowed_roles": ["admin", "armateur"],
        "sla_hours": 12,
        "required_documents": ["Manifeste signé"],
    },
    {
        "code": "declaration_marchandise",
        "title": "Déclaration marchandise",
        "description": "Déclarer les marchandises avec détails de tonnage et destination.",
        "access_mode": "pro",
        "allowed_roles": ["admin", "chargeur"],
        "sla_hours": 24,
        "required_documents": ["Facture commerciale", "Packing list"],
    },
    {
        "code": "suivi_sortie_marchandise",
        "title": "Suivi sortie marchandise",
        "description": "Demander le suivi d'une sortie marchandise et son enlèvement sécurisé.",
        "access_mode": "pro",
        "allowed_roles": ["admin", "chargeur"],
        "sla_hours": 24,
        "required_documents": [],
    },
]


def seed_service_types(apps, schema_editor):
    ServiceType = apps.get_model("eservices", "ServiceType")
    for item in SERVICE_TYPES:
        ServiceType.objects.update_or_create(
            code=item["code"],
            defaults={
                "title": item["title"],
                "description": item["description"],
                "access_mode": item["access_mode"],
                "allowed_roles": item["allowed_roles"],
                "sla_hours": item["sla_hours"],
                "required_documents": item["required_documents"],
                "is_active": True,
            },
        )


def unseed_service_types(apps, schema_editor):
    ServiceType = apps.get_model("eservices", "ServiceType")
    codes = [item["code"] for item in SERVICE_TYPES]
    ServiceType.objects.filter(code__in=codes).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("eservices", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_service_types, unseed_service_types),
    ]
