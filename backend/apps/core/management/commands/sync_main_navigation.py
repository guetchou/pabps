"""
Synchronise les menus CMS globaux du portail.

Usage:
    python manage.py sync_main_navigation
    python manage.py sync_main_navigation --dry-run
"""

from __future__ import annotations

from django.core.cache import cache
from django.core.management.base import BaseCommand
from django.db import transaction

from wagtail.models import Site

from apps.core.models import NavigationDataWidget, NavigationItem, NavigationMenu, NavigationQuickLink, SiteSettings
from apps.pages.models import ContactPage


MENU_DEFINITIONS = {
    "main": {
        "title": "Navigation principale",
        "items": [
            {
                "title": "Trafic fluvial",
                "url": "/suivi-bateaux",
                "layout_type": "mega",
                "summary": "Suivez les mouvements des bateaux, les conditions de navigation et les informations utiles sur le fleuve Congo.",
                "cta_primary": {"label": "Suivi des bateaux", "url": "/suivi-bateaux"},
                "cta_secondary": {"label": "Conditions du fleuve", "url": "/environnement-fleuve"},
                "quick_links": [
                    {"title": "Arrivees et departs", "url": "/suivi-bateaux", "icon": "Ship", "highlighted": True},
                    {"title": "Horaires bateaux", "url": "/suivi-bateaux?status=prevu", "icon": "Clock3"},
                    {"title": "Repertoire compagnies", "url": "/trafic-fluvial/repertoire-compagnies", "icon": "Users"},
                    {"title": "Avis aux navigateurs", "url": "/actualites", "icon": "Bell"},
                ],
                "data_widgets": [
                    {"widget_type": "active_vessels", "title": "Bateaux actifs", "source_key": "active_vessels", "unit": "actifs", "status": "Live", "url": "/suivi-bateaux"},
                    {"widget_type": "river_level", "title": "Niveau du fleuve", "source_key": "river_level", "unit": "m", "status": "Hydro", "url": "/environnement-fleuve"},
                    {"widget_type": "next_departure", "title": "Prochain depart", "source_key": "next_departure", "status": "Temps reel", "url": "/suivi-bateaux"},
                ],
                "promo": {
                    "title": "Tableau operationnel",
                    "description": "Une lecture dense et claire des departs, arrivees, alertes et statuts de mouvement.",
                    "cta_label": "Ouvrir le suivi",
                    "cta_url": "/suivi-bateaux",
                },
                "children": [
                    {
                        "title": "Navigation",
                        "description": "Mouvements, horaires et vues temps reel.",
                        "children": [
                            {"title": "Suivi des bateaux", "url": "/suivi-bateaux"},
                            {"title": "Arrivees et departs", "url": "/suivi-bateaux"},
                            {"title": "Horaires bateaux", "url": "/suivi-bateaux?status=prevu"},
                            {"title": "Repertoire des compagnies", "url": "/trafic-fluvial/repertoire-compagnies"},
                        ],
                    },
                    {
                        "title": "Conditions du fleuve",
                        "description": "Hydrologie et securite de navigation.",
                        "children": [
                            {"title": "Conditions de navigation", "url": "/environnement-fleuve"},
                            {"title": "Niveau du fleuve", "url": "/environnement-fleuve#hydrologie"},
                            {"title": "Avis aux navigateurs", "url": "/actualites"},
                        ],
                    },
                ],
            },
            {
                "title": "Voyageurs",
                "url": "/voyageurs",
                "layout_type": "mega",
                "summary": "Preparer sa traversee, consulter les horaires, les terminaux passagers et les services utiles avant depart.",
                "cta_primary": {"label": "Hub voyageurs", "url": "/voyageurs"},
                "cta_secondary": {"label": "Reservation traversee", "url": "/services-en-ligne?service=reservation_traversee"},
                "quick_links": [
                    {"title": "Preparer ma traversee", "url": "/voyageurs/formalites-embarquement", "icon": "BadgeCheck"},
                    {"title": "Terminaux passagers", "url": "/voyageurs/terminaux-passagers", "icon": "MapPinned"},
                    {"title": "Services voyageurs", "url": "/voyageurs#services", "icon": "LifeBuoy", "highlighted": True},
                ],
                "data_widgets": [
                    {"widget_type": "next_departure", "title": "Prochain depart", "source_key": "next_departure", "status": "Passagers", "url": "/suivi-bateaux"},
                    {"widget_type": "service_status", "title": "Services passagers", "value": "Disponibles", "status": "Reservation", "url": "/services-en-ligne?service=reservation_traversee"},
                ],
                "promo": {
                    "title": "Services passagers",
                    "description": "Horaires, formalites, terminaux et suivi des traversees dans un meme espace voyageur.",
                    "cta_label": "Voir la page voyageurs",
                    "cta_url": "/voyageurs",
                },
                "children": [
                    {
                        "title": "Preparer ma traversee",
                        "description": "Billets, formalites, enregistrement.",
                        "children": [
                            {"title": "Reservation traversee", "url": "/services-en-ligne?service=reservation_traversee"},
                            {"title": "Formalites embarquement", "url": "/voyageurs/formalites-embarquement"},
                            {"title": "Bagages", "url": "/voyageurs/bagages"},
                            {"title": "Enregistrement", "url": "/voyageurs/enregistrement"},
                        ],
                    },
                    {
                        "title": "Acces et terminaux",
                        "description": "Terminal passagers, assistance et surete.",
                        "children": [
                            {"title": "Terminaux passagers", "url": "/voyageurs/terminaux-passagers"},
                            {"title": "Accessibilite", "url": "/voyageurs/accessibilite"},
                            {"title": "Securite", "url": "/voyageurs/securite"},
                            {"title": "Arrivees et departs", "url": "/suivi-bateaux"},
                        ],
                    },
                ],
            },
            {
                "title": "Logistique et fret",
                "url": "/logistique-fret",
                "layout_type": "mega",
                "summary": "Accedez aux operations fret, au transit douanier, aux entrepots et au corridor logistique du PABPS.",
                "cta_primary": {"label": "Logistique et fret", "url": "/logistique-fret"},
                "cta_secondary": {"label": "Hub multimodal", "url": "/hub-multimodal"},
                "quick_links": [
                    {"title": "Transport marchandises", "url": "/logistique-fret", "icon": "Boxes"},
                    {"title": "Transit douanier", "url": "/commerce-transfrontalier", "icon": "FileCheck"},
                    {"title": "Corridor logistique", "url": "/hub-multimodal", "icon": "Route", "highlighted": True},
                ],
                "data_widgets": [
                    {"widget_type": "service_status", "title": "Operations", "value": "En ligne", "status": "Fret", "url": "/portail-pro"},
                    {"widget_type": "open_tenders", "title": "DAO ouverts", "source_key": "open_tenders", "unit": "ouverts", "url": "/appels-offres"},
                ],
                "promo": {
                    "title": "Portail professionnel",
                    "description": "Services numeriques, procedures et suivi des demandes logistiques.",
                    "cta_label": "Acceder au portail pro",
                    "cta_url": "/portail-pro",
                },
                "children": [
                    {
                        "title": "Operations fret",
                        "description": "Flux physiques et manutention.",
                        "children": [
                            {"title": "Transport marchandises", "url": "/logistique-fret"},
                            {"title": "Operations portuaires", "url": "/prestations"},
                            {"title": "Manutention", "url": "/prestations"},
                            {"title": "Entrepots", "url": "/hub-multimodal"},
                        ],
                    },
                    {
                        "title": "Transit et corridor",
                        "description": "Passage frontalier et chaine logistique regionale.",
                        "children": [
                            {"title": "Transit douanier", "url": "/commerce-transfrontalier"},
                            {"title": "Corridor logistique", "url": "/hub-multimodal"},
                            {"title": "Tarification", "url": "/barremes"},
                            {"title": "Services en ligne", "url": "/services-en-ligne"},
                        ],
                    },
                ],
            },
            {
                "title": "Services portuaires",
                "url": "/services-en-ligne",
                "layout_type": "mega",
                "summary": "Reserver, demander ou suivre les services portuaires et nautiques du PABPS.",
                "cta_primary": {"label": "E-services", "url": "/services-en-ligne"},
                "cta_secondary": {"label": "Portail pro", "url": "/portail-pro"},
                "quick_links": [
                    {"title": "Reservation de quai", "url": "/services-en-ligne?service=reservation_quai", "icon": "Anchor"},
                    {"title": "Badge d'acces", "url": "/services-en-ligne?service=badge_acces_port", "icon": "BadgeCheck"},
                    {"title": "Suivre une demande", "url": "/services-en-ligne#suivi-demande", "icon": "Search", "highlighted": True},
                ],
                "data_widgets": [
                    {"widget_type": "service_status", "title": "E-services", "value": "24/7", "status": "Disponibles", "url": "/services-en-ligne"},
                    {"widget_type": "service_status", "title": "Portail pro", "value": "Actif", "status": "Connecte", "url": "/portail-pro"},
                ],
                "promo": {
                    "title": "Demarches en ligne",
                    "description": "Centraliser les reservations, demandes et suivis sans passer par des formulaires papier.",
                    "cta_label": "Ouvrir les e-services",
                    "cta_url": "/services-en-ligne",
                },
                "children": [
                    {
                        "title": "Services navires",
                        "description": "Prestations nautiques et techniques.",
                        "children": [
                            {"title": "Services navires", "url": "/prestations"},
                            {"title": "Pilotage", "url": "/prestations"},
                            {"title": "Remorquage", "url": "/prestations"},
                            {"title": "Avitaillement", "url": "/prestations"},
                        ],
                    },
                    {
                        "title": "Services numeriques",
                        "description": "Demandes et reservations en ligne.",
                        "children": [
                            {"title": "Reservation de quai", "url": "/services-en-ligne?service=reservation_quai"},
                            {"title": "Prise de rendez-vous", "url": "/services-en-ligne?service=rdv_en_ligne"},
                            {"title": "Badge d'acces", "url": "/services-en-ligne?service=badge_acces_port"},
                            {"title": "Suivre une demande", "url": "/services-en-ligne#suivi-demande"},
                        ],
                    },
                ],
            },
            {
                "title": "Investisseurs et entreprises",
                "url": "/espace-investisseurs",
                "layout_type": "mega",
                "summary": "Retrouvez les opportunites, appels d'offres, statistiques et documents strategiques du PABPS.",
                "cta_primary": {"label": "Espace investisseurs", "url": "/espace-investisseurs"},
                "cta_secondary": {"label": "Appels d'offres", "url": "/appels-offres"},
                "quick_links": [
                    {"title": "Appels d'offres", "url": "/appels-offres", "icon": "Briefcase"},
                    {"title": "Investir au port", "url": "/investir-pabps", "icon": "TrendingUp"},
                    {"title": "Statistiques portuaires", "url": "/port-data", "icon": "BarChart3", "highlighted": True},
                ],
                "data_widgets": [
                    {"widget_type": "open_tenders", "title": "DAO ouverts", "source_key": "open_tenders", "unit": "ouverts", "url": "/appels-offres"},
                    {"widget_type": "latest_notice", "title": "Derniere actualite", "source_key": "latest_notice", "url": "/actualites"},
                ],
                "promo": {
                    "title": "Observatoire portuaire",
                    "description": "Statistiques, vision strategique et projets pour les partenaires et investisseurs.",
                    "cta_label": "Voir Port Data",
                    "cta_url": "/port-data",
                },
                "children": [
                    {
                        "title": "Opportunites",
                        "description": "Investissement et partenariats.",
                        "children": [
                            {"title": "Opportunites d'investissement", "url": "/investir-pabps"},
                            {"title": "Zones logistiques", "url": "/hub-multimodal"},
                            {"title": "Partenariats", "url": "/espace-investisseurs"},
                        ],
                    },
                    {
                        "title": "Ressources",
                        "description": "Marches, donnees et documents utiles.",
                        "children": [
                            {"title": "Appels d'offres", "url": "/appels-offres"},
                            {"title": "Statistiques portuaires", "url": "/port-data"},
                            {"title": "Documents strategiques", "url": "/publications"},
                            {"title": "Reglementation", "url": "/textes-officiels"},
                        ],
                    },
                ],
            },
            {
                "title": "Le port",
                "url": "/le-pabps",
                "layout_type": "mega",
                "summary": "Decouvrez la direction, l'organisation, le reseau des ports et les engagements de transformation du PABPS.",
                "cta_primary": {"label": "Le PABPS", "url": "/le-pabps"},
                "cta_secondary": {"label": "Contact", "url": "/contact"},
                "quick_links": [
                    {"title": "Direction", "url": "/gouvernance", "icon": "Building2"},
                    {"title": "Organisation", "url": "/organisation", "icon": "Network"},
                    {"title": "Reseau des ports", "url": "/sites-portuaires", "icon": "Map", "highlighted": True},
                ],
                "data_widgets": [
                    {"widget_type": "latest_notice", "title": "Derniere actualite", "source_key": "latest_notice", "url": "/actualites"},
                    {"widget_type": "service_status", "title": "Contact public", "value": "Ouvert", "status": "Institutionnel", "url": "/contact"},
                ],
                "promo": {
                    "title": "Port vert et durable",
                    "description": "Les engagements environnementaux et les projets structurants du PABPS.",
                    "cta_label": "Voir les engagements",
                    "cta_url": "/engagement-durable",
                },
                "children": [
                    {
                        "title": "Gouvernance",
                        "description": "Organisation et pilotage institutionnel.",
                        "children": [
                            {"title": "Direction", "url": "/gouvernance"},
                            {"title": "Organisation", "url": "/organisation"},
                            {"title": "Mission et vision", "url": "/institutionnel"},
                        ],
                    },
                    {
                        "title": "Territoire portuaire",
                        "description": "Sites, reseau et transformation.",
                        "children": [
                            {"title": "Reseau des ports", "url": "/sites-portuaires"},
                            {"title": "Port vert", "url": "/engagement-durable"},
                            {"title": "Actualites", "url": "/actualites"},
                            {"title": "Contact", "url": "/contact"},
                        ],
                    },
                ],
            },
        ],
    },
    "utility": {
        "title": "Navigation utilitaire",
        "items": [
            {"title": "Portail Pro", "url": "/portail-pro", "highlighted": True},
            {"title": "E-services portuaires", "url": "/services-en-ligne"},
            {"title": "Contact", "url": "/contact"},
        ],
    },
    "footer_col1": {
        "title": "Hub Logistique",
        "items": [
            {"title": "Hub Multimodal", "url": "/hub-multimodal"},
            {"title": "Commerce Transfrontalier", "url": "/commerce-transfrontalier"},
            {"title": "Logistique Urbaine", "url": "/logistique-urbaine"},
            {"title": "Barèmes & Simulateur", "url": "/barremes"},
            {"title": "Suivi des bateaux", "url": "/suivi-bateaux"},
        ],
    },
    "footer_col2": {
        "title": "Institutionnel",
        "items": [
            {"title": "Le PABPS", "url": "/le-pabps"},
            {"title": "Direction", "url": "/gouvernance"},
            {"title": "Organisation", "url": "/organisation"},
            {"title": "Cadre juridique", "url": "/textes-officiels"},
            {"title": "Réseau des ports", "url": "/sites-portuaires"},
            {"title": "Port Vert", "url": "/engagement-durable"},
        ],
    },
    "footer_col3": {
        "title": "Ressources",
        "items": [
            {"title": "Espace Investisseurs", "url": "/espace-investisseurs"},
            {"title": "Appels d'offres", "url": "/appels-offres"},
            {"title": "Publications", "url": "/publications"},
            {"title": "Actualités", "url": "/actualites"},
            {"title": "Carrières", "url": "/carrieres"},
            {"title": "Réservation en ligne", "url": "/services-en-ligne?service=reservation_traversee"},
            {"title": "RDV en ligne", "url": "/services-en-ligne?service=rdv_en_ligne"},
            {"title": "Badge d'accès", "url": "/services-en-ligne?service=badge_acces_port"},
            {"title": "Suivre une demande", "url": "/services-en-ligne#suivi-demande"},
            {"title": "Recrutement & stages", "url": "/carrieres#recrutement-stages"},
            {"title": "Nous rejoindre", "url": "/carrieres#nous-rejoindre"},
            {"title": "Contact", "url": "/contact"},
        ],
    },
    "footer_legal": {
        "title": "Liens légaux",
        "items": [
            {"title": "Mentions légales", "url": "/mentions-legales"},
            {"title": "Confidentialité", "url": "/politique-confidentialite"},
            {"title": "Accessibilité", "url": "/accessibilite"},
        ],
    },
}


def _print_items(command, items: list[dict], depth: int = 1) -> None:
    prefix = "  " * depth
    for item in items:
        command.stdout.write(f"{prefix}- {item['title']} -> {item.get('url', '#')}")
        for child in item.get("children", []):
            _print_items(command, [child], depth + 1)


def _create_item(menu: NavigationMenu, item_data: dict, sort_order: int, parent: NavigationItem | None = None) -> NavigationItem:
    cta_primary = item_data.get("cta_primary") or {}
    cta_secondary = item_data.get("cta_secondary") or {}
    promo = item_data.get("promo") or {}

    item = NavigationItem.objects.create(
        menu=menu,
        parent=parent,
        title=item_data["title"],
        link_page=None,
        link_url=item_data.get("url", ""),
        open_in_new_tab=bool(item_data.get("open_in_new_tab", False)),
        is_highlighted=bool(item_data.get("highlighted", False)),
        icon=item_data.get("icon", ""),
        description=item_data.get("description", ""),
        audience=item_data.get("audience", ""),
        layout_type=item_data.get("layout_type", "simple"),
        summary=item_data.get("summary", ""),
        cta_primary_label=cta_primary.get("label", ""),
        cta_primary_url=cta_primary.get("url", ""),
        cta_secondary_label=cta_secondary.get("label", ""),
        cta_secondary_url=cta_secondary.get("url", ""),
        promo_title=promo.get("title", ""),
        promo_description=promo.get("description", ""),
        promo_cta_label=promo.get("cta_label", ""),
        promo_cta_url=promo.get("cta_url", ""),
        sort_order=sort_order,
    )

    for quick_index, quick_link in enumerate(item_data.get("quick_links", [])):
        NavigationQuickLink.objects.create(
            parent_item=item,
            title=quick_link["title"],
            description=quick_link.get("description", ""),
            icon=quick_link.get("icon", ""),
            link_page=None,
            link_url=quick_link.get("url", ""),
            is_highlighted=bool(quick_link.get("highlighted", False)),
            sort_order=quick_index,
        )

    for widget_index, widget in enumerate(item_data.get("data_widgets", [])):
        NavigationDataWidget.objects.create(
            parent_item=item,
            widget_type=widget.get("widget_type", "service_status"),
            title=widget["title"],
            source_key=widget.get("source_key", ""),
            value_override=widget.get("value", ""),
            unit=widget.get("unit", ""),
            status=widget.get("status", ""),
            link_page=None,
            link_url=widget.get("url", ""),
            sort_order=widget_index,
        )

    for child_index, child in enumerate(item_data.get("children", [])):
        _create_item(menu, child, child_index, parent=item)

    return item


class Command(BaseCommand):
    help = "Synchronise les menus globaux du portail (header, footer et liens légaux)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Affiche les opérations sans modifier la base.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]

        if dry_run:
            for slug, definition in MENU_DEFINITIONS.items():
                self.stdout.write(self.style.WARNING(f"[dry-run] Menu {slug} -> {definition['title']}"))
                _print_items(self, definition["items"])
            self.stdout.write(self.style.SUCCESS("[dry-run] Synchronisation simulée."))
            return

        with transaction.atomic():
            for slug, definition in MENU_DEFINITIONS.items():
                menu, created = NavigationMenu.objects.get_or_create(
                    slug=slug,
                    defaults={"title": definition["title"]},
                )
                menu.title = definition["title"]
                menu.save(update_fields=["title"])

                deleted_count = menu.items.count()
                menu.items.all().delete()

                for index, item in enumerate(definition["items"]):
                    _create_item(menu, item, index)

                action = "créé" if created else "mis à jour"
                total_count = menu.items.count()
                self.stdout.write(
                    self.style.SUCCESS(
                        f"Menu {slug} {action}: {deleted_count} supprimés, {total_count} éléments recréés."
                    )
                )

            default_site = Site.objects.filter(is_default_site=True).first()
            contact_page = ContactPage.objects.live().first()
            if default_site and contact_page:
                site_settings = SiteSettings.for_site(default_site)
                if site_settings.contact_page_id != contact_page.id:
                    site_settings.contact_page = contact_page
                    site_settings.save(update_fields=["contact_page"])
                    self.stdout.write(
                        self.style.SUCCESS(
                            f"Page de contact globale définie sur: {contact_page.title}"
                        )
                    )

        cache.delete("api:site_config")
