from __future__ import annotations

from datetime import date

from django.core.management.base import BaseCommand
from wagtail.models import Page

from apps.pages.models import (
    DocumentIndexPage,
    HomePage,
    NewsIndexPage,
    OfficialTextIndexPage,
    PortSiteIndexPage,
    PortSiteIndexManualStat,
    PublicationIndexPage,
    ServiceIndexPage,
    TenderIndexPage,
)


def raw_html(value: str):
    return ("raw_html", value.strip())


INDEX_PAGE_DEFINITIONS = [
    {
        "model": ServiceIndexPage,
        "slug": "prestations",
        "title": "Prestations",
        "search_description": "Découvrez l'ensemble des prestations et services proposés par le PABPS.",
        "intro": "<p>Découvrez l'ensemble des prestations et services proposés par le PABPS.</p>",
        "body": [],
    },
    {
        "model": PortSiteIndexPage,
        "slug": "sites-portuaires",
        "title": "Sites portuaires",
        "search_description": "Découvrez les 13 sites portuaires gérés par le PABPS en République du Congo : 4 ports à Brazzaville et 9 ports secondaires.",
        "intro": "<p>13 sites au service du transport fluvial congolais.</p>",
        "body": [
            raw_html(
                """
                <div class="rounded-2xl p-8 md:p-10 flex flex-col sm:flex-row items-center justify-between gap-6"
                     style="background: linear-gradient(135deg,#0A2342 0%,#1565C0 100%);">
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
                      <span class="text-pabps-gold text-xl font-black">+</span>
                    </div>
                    <div>
                      <p class="text-white font-bold text-lg leading-tight m-0">Hub Multimodal PABPS</p>
                      <p class="text-white/70 text-sm mt-1 mb-0">Corridor fluvial Pointe-Noire - Brazzaville - Bangui</p>
                    </div>
                  </div>
                  <a href="/hub-multimodal" class="btn-gold no-underline">Découvrir le Hub</a>
                </div>
                """
            ),
        ],
    },
    {
        "model": OfficialTextIndexPage,
        "slug": "textes-officiels",
        "title": "Textes officiels",
        "search_description": "Consultez les textes officiels, lois, décrets et arrêtés relatifs au PABPS.",
        "intro": "<p>Consultez les textes officiels, lois, décrets et arrêtés relatifs au PABPS.</p>",
        "body": [],
    },
    {
        "model": PublicationIndexPage,
        "slug": "publications",
        "title": "Publications et rapports",
        "search_description": "Rapports annuels, études et publications officielles du Port Autonome de Brazzaville et Ports Secondaires.",
        "intro": "<p>Documents officiels, rapports annuels, études et statistiques du PABPS.</p>",
        "body": [],
    },
    {
        "model": NewsIndexPage,
        "slug": "actualites",
        "title": "Actualités",
        "search_description": "Suivez toutes les actualités du Port Autonome de Brazzaville et Ports Secondaires.",
        "intro": "<p>Informations officielles du Port Autonome de Brazzaville et Ports Secondaires.</p>",
        "body": [
            raw_html(
                """
                <div class="rounded-2xl p-8 md:p-10 flex flex-col sm:flex-row items-center justify-between gap-6"
                     style="background: linear-gradient(135deg,#0A2342 0%,#1565C0 100%);">
                  <div>
                    <p class="text-white font-extrabold text-xl mb-1">Restez informe</p>
                    <p class="text-white/70 text-sm mb-0">Toutes les publications officielles du PABPS en un seul endroit.</p>
                  </div>
                  <a href="/publications" class="btn-gold no-underline">Publications officielles</a>
                </div>
                """
            ),
        ],
    },
    {
        "model": TenderIndexPage,
        "slug": "appels-offres",
        "title": "Appels d'offres",
        "search_description": "Consultez les appels d'offres et opportunités de marchés du Port Autonome de Brazzaville et Ports Secondaires.",
        "intro": "<p>Opportunités de marchés et d'affaires avec le Port Autonome de Brazzaville.</p>",
        "body": [],
    },
    {
        "model": DocumentIndexPage,
        "slug": "documents",
        "title": "Centre documentaire",
        "search_description": "Téléchargez les documents officiels du Port Autonome de Brazzaville : rapports, textes officiels, formulaires et guides.",
        "intro": "<p>Accédez aux documents institutionnels, textes officiels et publications du PABPS.</p>",
        "body": [],
    },
]


MANUAL_STATS_SEEDS = {
    "sites-portuaires": [
        {
            "stat_key": "annual_capacity",
            "label": "Capacite annuelle",
            "value": "A valider",
            "unit": "",
            "reference_date": date(2026, 3, 12),
            "source_note": "Seed editorial de demonstration. Remplacer par la valeur institutionnelle validee.",
            "is_active": True,
        },
        {
            "stat_key": "passenger_traffic",
            "label": "Trafic passagers",
            "value": "En collecte",
            "unit": "",
            "reference_date": date(2026, 3, 12),
            "source_note": "Seed editorial de demonstration. Renseigner la valeur issue de la source operationnelle ou validee.",
            "is_active": True,
        },
    ]
}


class Command(BaseCommand):
    help = "Crée ou met à jour les pages d'index Wagtail pour aligner les titres/intros/métadonnées sur le frontend."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Affiche les opérations sans modifier la base.")

    def sync_manual_stats(self, page, slug: str):
        stat_seeds = MANUAL_STATS_SEEDS.get(slug, [])
        if not stat_seeds:
            return

        for stat_seed in stat_seeds:
            existing_stat = PortSiteIndexManualStat.objects.filter(
                index_page=page,
                stat_key=stat_seed["stat_key"],
            ).first()
            if existing_stat:
                self.stdout.write(
                    self.style.WARNING(
                        f"KPI manuel {slug}/{stat_seed['stat_key']} conserve: deja present."
                    )
                )
                continue

            PortSiteIndexManualStat.objects.create(index_page=page, **stat_seed)
            self.stdout.write(
                self.style.SUCCESS(
                    f"KPI manuel {slug}/{stat_seed['stat_key']} cree."
                )
            )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        home = HomePage.objects.live().first() or HomePage.objects.first()
        parent = home or Page.get_first_root_node()

        if dry_run:
            for definition in INDEX_PAGE_DEFINITIONS:
                self.stdout.write(
                    f"[dry-run] {definition['slug']} -> {definition['model'].__name__}"
                )
                for stat_seed in MANUAL_STATS_SEEDS.get(definition["slug"], []):
                    self.stdout.write(
                        f"[dry-run] {definition['slug']} -> manual stat {stat_seed['stat_key']}"
                    )
            return

        for definition in INDEX_PAGE_DEFINITIONS:
            model = definition["model"]
            slug = definition["slug"]

            existing_sibling = Page.objects.child_of(parent).filter(slug=slug).first()
            if existing_sibling and not isinstance(existing_sibling.specific, model):
                self.stdout.write(
                    self.style.WARNING(
                        f"Slug {slug} ignoré: déjà utilisé par {existing_sibling.specific_class.__name__}."
                    )
                )
                continue

            page = model.objects.filter(slug=slug).first()
            created = page is None

            if created:
                page = model(
                    title=definition["title"],
                    slug=slug,
                    seo_title=definition["title"],
                    search_description=definition["search_description"],
                    intro=definition["intro"],
                    body=definition["body"],
                )
                parent.add_child(instance=page)
            else:
                page.title = definition["title"]
                page.slug = slug
                page.seo_title = definition["title"]
                page.search_description = definition["search_description"]
                page.intro = definition["intro"]
                page.body = definition["body"]

            revision = page.save_revision()
            revision.publish()
            self.sync_manual_stats(page, slug)

            action = "créée" if created else "mise à jour"
            self.stdout.write(self.style.SUCCESS(f"Page index {slug} {action}."))
