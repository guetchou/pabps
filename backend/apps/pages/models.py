# =============================================================================
# PABPS — Modèles de pages Wagtail (headless)
# Toutes les pages institutionnelles du portail
# =============================================================================

from django.db import models
from modelcluster.contrib.taggit import ClusterTaggableManager
from modelcluster.fields import ParentalKey, ParentalManyToManyField
from taggit.models import TaggedItemBase
from wagtail.admin.panels import (
    FieldPanel,
    FieldRowPanel,
    InlinePanel,
    MultiFieldPanel,
    ObjectList,
    TabbedInterface,
)
from wagtail.blocks import (
    CharBlock,
    ChoiceBlock,
    DateBlock,
    EmailBlock,
    ListBlock,
    PageChooserBlock,
    RichTextBlock,
    StreamBlock,
    StructBlock,
    URLBlock,
)
from wagtail.contrib.table_block.blocks import TableBlock
from wagtail.documents.blocks import DocumentChooserBlock
from wagtail.fields import RichTextField, StreamField
from wagtail.images.blocks import ImageChooserBlock
from wagtail.models import Orderable, Page
from wagtail.search import index
from wagtail.snippets.models import register_snippet


# =============================================================================
# BLOCS StreamField réutilisables
# =============================================================================

class ImageWithCaptionBlock(StructBlock):
    """Image avec légende."""
    image = ImageChooserBlock(label="Image")
    caption = CharBlock(required=False, label="Légende")
    alt = CharBlock(required=False, label="Texte alternatif (accessibilité)")

    class Meta:
        icon = "image"
        label = "Image avec légende"
        template = "blocks/image_with_caption.html"


class CallToActionBlock(StructBlock):
    """Bouton d'appel à l'action."""
    text = CharBlock(label="Texte du bouton")
    url = URLBlock(required=False, label="URL externe")
    page = PageChooserBlock(required=False, label="Page interne")
    style = ChoiceBlock(
        choices=[
            ("primary", "Principal (bleu)"),
            ("secondary", "Secondaire (contour)"),
            ("gold", "Or (accentué)"),
        ],
        default="primary",
        label="Style",
    )

    class Meta:
        icon = "link"
        label = "Bouton CTA"


class HighlightBoxBlock(StructBlock):
    """Encadré mis en avant (info, attention, note)."""
    style = ChoiceBlock(
        choices=[
            ("info", "Information (bleu)"),
            ("warning", "Attention (orange)"),
            ("success", "Succès (vert)"),
            ("neutral", "Neutre (gris)"),
        ],
        default="info",
        label="Style",
    )
    title = CharBlock(required=False, label="Titre")
    content = RichTextBlock(label="Contenu")

    class Meta:
        icon = "warning"
        label = "Encadré mis en avant"


class KeyFigureBlock(StructBlock):
    """Chiffre clé / statistique."""
    value = CharBlock(label="Valeur (ex : 250 000)")
    unit = CharBlock(required=False, label="Unité (ex : tonnes)")
    label = CharBlock(label="Libellé")
    icon = CharBlock(required=False, label="Icône Lucide")

    class Meta:
        icon = "order"
        label = "Chiffre clé"


class HomeProjectBlock(StructBlock):
    """Projet structurant affiché sur la page d'accueil."""

    title = CharBlock(label="Titre du projet")
    summary = CharBlock(label="Résumé")
    timeline = CharBlock(required=False, label="Échéance / période")
    image = ImageChooserBlock(required=False, label="Photo du projet")
    eco_note = CharBlock(
        required=False,
        label="Infobulle écologique",
        help_text="Ex : Norme MARPOL appliquée sur ce projet.",
    )
    status = ChoiceBlock(
        choices=[
            ("en_cours", "En cours"),
            ("planifie", "Planifié"),
            ("livre", "Livré"),
        ],
        default="en_cours",
        label="Statut",
    )
    link_page = PageChooserBlock(required=False, label="Page interne")
    link_url = URLBlock(required=False, label="URL externe")

    class Meta:
        icon = "list-ul"
        label = "Projet"


class PersonBlock(StructBlock):
    """Fiche d'une personne (gouvernance, organigramme)."""
    name = CharBlock(label="Nom complet")
    title = CharBlock(label="Titre / Fonction")
    photo = ImageChooserBlock(required=False, label="Photo")
    bio = RichTextBlock(required=False, label="Biographie courte")
    email = EmailBlock(required=False, label="Email professionnel")

    class Meta:
        icon = "user"
        label = "Personne"


class DepartmentBlock(StructBlock):
    """Département ou direction pour l'organigramme."""
    name = CharBlock(label="Nom du département")
    director = CharBlock(required=False, label="Directeur")
    description = RichTextBlock(required=False, label="Description")
    sub_units = ListBlock(CharBlock(), required=False, label="Sous-unités")

    class Meta:
        icon = "group"
        label = "Département"


class ServiceFeatureBlock(StructBlock):
    """Caractéristique d'un service portuaire."""
    icon = CharBlock(label="Icône Lucide")
    title = CharBlock(label="Titre")
    description = CharBlock(label="Description courte")

    class Meta:
        icon = "list-ul"
        label = "Caractéristique de service"


class TariffTableBlock(StructBlock):
    """Tableau de tarif avec titre et notes."""
    title = CharBlock(label="Titre du tableau")
    description = RichTextBlock(required=False, label="Description")
    table = TableBlock(label="Tableau de tarifs")
    notes = RichTextBlock(required=False, label="Notes et conditions")

    class Meta:
        icon = "table"
        label = "Tableau de tarifs"


class FAQItemBlock(StructBlock):
    """Question / Réponse pour la FAQ."""
    question = CharBlock(label="Question")
    answer = RichTextBlock(label="Réponse")

    class Meta:
        icon = "help"
        label = "Question / Réponse"


class PortSiteCardBlock(StructBlock):
    """Carte d'un site portuaire pour affichage en liste."""
    name = CharBlock(label="Nom du port")
    location = CharBlock(label="Localisation")
    description = RichTextBlock(label="Description")
    image = ImageChooserBlock(required=False, label="Image")

    class Meta:
        icon = "site"
        label = "Carte de site portuaire"


# StreamBlock de contenu riche standard
class StandardContentStreamBlock(StreamBlock):
    paragraph = RichTextBlock(
        features=["h2", "h3", "h4", "bold", "italic", "link", "ol", "ul", "hr", "blockquote"],
        label="Paragraphe",
    )
    image = ImageWithCaptionBlock()
    highlight = HighlightBoxBlock()
    cta = CallToActionBlock()
    key_figures = ListBlock(KeyFigureBlock(), label="Chiffres clés")
    document = DocumentChooserBlock(label="Document à télécharger")
    table = TableBlock(label="Tableau")
    raw_html = RichTextBlock(
        features=["embed"],
        label="Contenu intégré",
    )

    class Meta:
        block_counts = {
            "raw_html": {"max_num": 2},
        }


# =============================================================================
# PAGE D'ACCUEIL
# =============================================================================
class HomePage(Page):
    """Page d'accueil institutionnelle du portail PABPS."""

    # Héro / bannière principale
    hero_title = models.CharField(
        max_length=200,
        verbose_name="Titre héro",
        default="Port Autonome de Brazzaville et Ports Secondaires",
    )
    hero_subtitle = models.TextField(
        max_length=400,
        blank=True,
        verbose_name="Sous-titre héro",
    )
    hero_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image héro",
    )
    hero_cta_primary_text = models.CharField(
        max_length=80,
        blank=True,
        verbose_name="Texte CTA principal",
        default="Nos services",
    )
    hero_cta_primary_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Lien CTA principal",
    )
    hero_cta_secondary_text = models.CharField(
        max_length=80,
        blank=True,
        verbose_name="Texte CTA secondaire",
        default="Nous contacter",
    )
    hero_cta_secondary_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Lien CTA secondaire",
    )

    # Section chiffres clés
    key_figures = StreamField(
        [("figure", KeyFigureBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Chiffres clés",
    )
    projects = StreamField(
        [("project", HomeProjectBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Projets structurants",
    )

    # Introduction institutionnelle
    intro_title = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Titre section introduction",
    )
    intro_text = RichTextField(
        blank=True,
        verbose_name="Texte d'introduction",
    )
    impact_title = models.CharField(
        max_length=200,
        blank=True,
        default="Une logistique au service du vivant",
        verbose_name="Titre section impact",
    )
    impact_text = RichTextField(
        blank=True,
        verbose_name="Texte section impact",
        default=(
            "<p>Le PABPS s'engage pour une navigation fluviale respectueuse de "
            "l'écosystème du Bassin du Congo. Nous transformons nos infrastructures "
            "pour réduire notre empreinte carbone.</p>"
        ),
    )
    impact_cta_text = models.CharField(
        max_length=120,
        blank=True,
        default="Découvrir nos actions vertes",
        verbose_name="Texte CTA impact",
    )
    impact_cta_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Lien page CTA impact",
    )
    impact_cta_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="URL externe CTA impact",
    )
    manifesto_title = models.CharField(
        max_length=255,
        blank=True,
        default="Manifeste : Pour un Horizon Fluvial Durable",
        verbose_name="Titre manifeste Port Vert",
    )
    manifesto_body = RichTextField(
        blank=True,
        verbose_name="Texte manifeste Port Vert",
        default=(
            "<p><strong>Conjurer performance logistique et préservation du Bassin du Congo.</strong></p>"
            "<p>Au Port Autonome de Brazzaville et Ports Secondaires (PABPS), nous croyons que l'avenir de la "
            "connectivité africaine se joue sur l'eau. Mais cette ambition ne peut se construire au détriment "
            "de notre patrimoine naturel.</p>"
            "<p>Parce que le fleuve Congo est notre route, mais aussi notre vie, nous engageons le PABPS dans "
            "une transformation historique : celle du <strong>Port Vert</strong>.</p>"
            "<p><strong>Nos trois piliers d'action :</strong></p>"
            "<p><strong>Une infrastructure décarbonée :</strong> Moderniser nos équipements de manutention pour "
            "réduire les émissions de CO2 et favoriser les énergies propres sur nos quais.</p>"
            "<p><strong>Une gestion circulaire :</strong> Transformer les défis de l'ensablement en opportunités "
            "et traiter chaque déchet portuaire pour protéger la pureté de nos eaux.</p>"
            "<p><strong>Une croissance inclusive :</strong> Faire des ports secondaires des moteurs de "
            "développement local respectueux de la biodiversité riveraine.</p>"
            "<p>Le PABPS ne se contente plus de transporter des marchandises ; il transporte une "
            "<strong>vision responsable</strong> pour les générations futures.</p>"
        ),
    )
    manifesto_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image manifeste Port Vert",
    )

    # Contenu additionnel
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu additionnel",
    )

    # Panneaux d'administration
    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel("hero_title"),
            FieldPanel("hero_subtitle"),
            FieldPanel("hero_image"),
            FieldRowPanel([
                FieldPanel("hero_cta_primary_text"),
                FieldPanel("hero_cta_primary_page"),
            ]),
            FieldRowPanel([
                FieldPanel("hero_cta_secondary_text"),
                FieldPanel("hero_cta_secondary_page"),
            ]),
        ], heading="Bannière principale"),
        FieldPanel("key_figures"),
        MultiFieldPanel([
            FieldPanel("intro_title"),
            FieldPanel("intro_text"),
        ], heading="Introduction institutionnelle"),
        MultiFieldPanel([
            FieldPanel("impact_title"),
            FieldPanel("impact_text"),
            FieldRowPanel([
                FieldPanel("impact_cta_text"),
                FieldPanel("impact_cta_page"),
            ]),
            FieldPanel("impact_cta_url"),
        ], heading="Section Impact — Port Vert"),
        MultiFieldPanel([
            FieldPanel("manifesto_title"),
            FieldPanel("manifesto_body"),
            FieldPanel("manifesto_image"),
        ], heading="Manifeste — Port Vert"),
        FieldPanel("projects"),
        FieldPanel("body"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("hero_title"),
        index.SearchField("intro_text"),
        index.SearchField("impact_text"),
        index.SearchField("manifesto_body"),
    ]

    # Une seule page d'accueil autorisée
    max_count = 1
    parent_page_types = ["wagtailcore.Page"]
    subpage_types = [
        "pages.StandardPage",
        "pages.GovernancePage",
        "pages.OrganisationPage",
        "pages.PortSiteIndexPage",
        "pages.ServiceIndexPage",
        "pages.TariffPage",
        "pages.OfficialTextIndexPage",
        "pages.PublicationIndexPage",
        "pages.NewsIndexPage",
        "pages.TenderIndexPage",
        "pages.DocumentIndexPage",
        "pages.ContactPage",
        "pages.FAQPage",
        "pages.StandardPage",  # Mentions légales, etc.
    ]

    class Meta:
        verbose_name = "Page d'accueil"


# =============================================================================
# PAGE STANDARD (contenu générique CMS)
# =============================================================================
class StandardPage(Page):
    """Page générique pour contenus institutionnels libres."""

    intro = RichTextField(blank=True, verbose_name="Introduction")
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image de couverture",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
    ]

    parent_page_types = [
        "pages.HomePage",
        "pages.StandardPage",
        "wagtailcore.Page",
    ]

    class Meta:
        verbose_name = "Page standard"
        verbose_name_plural = "Pages standard"


# =============================================================================
# PAGE GOUVERNANCE
# =============================================================================
class GovernancePage(Page):
    """Page présentant les organes de gouvernance du PABPS."""

    intro = RichTextField(blank=True, verbose_name="Introduction")
    governance_members = StreamField(
        [("person", PersonBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Membres de la gouvernance",
    )
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu complémentaire",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("governance_members"),
        FieldPanel("body"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
    ]

    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page gouvernance"


# =============================================================================
# PAGE ORGANISATION / ORGANIGRAMME
# =============================================================================
class OrganisationPage(Page):
    """Page présentant l'organisation interne du PABPS."""

    intro = RichTextField(blank=True, verbose_name="Introduction")
    organisation_chart_description = RichTextField(
        blank=True,
        verbose_name="Description de l'organigramme",
    )
    departments = StreamField(
        [("department", DepartmentBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Départements et directions",
    )
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("organisation_chart_description"),
        FieldPanel("departments"),
        FieldPanel("body"),
    ]

    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page organisation"


# =============================================================================
# SITES PORTUAIRES — Index + Fiche détail
# =============================================================================
class PortSiteIndexPage(Page):
    """Page index listant tous les sites portuaires."""

    intro = RichTextField(blank=True, verbose_name="Introduction")
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
        InlinePanel("manual_stats", label="KPI manuels"),
    ]

    subpage_types = ["pages.PortSitePage"]
    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page index — Sites portuaires"


class PortSiteIndexManualStat(Orderable):
    """KPI manuel pour le bandeau de synthèse des sites portuaires."""

    STAT_KEY_CHOICES = [
        ("passenger_traffic", "Trafic passagers"),
        ("annual_capacity", "Capacité annuelle"),
        ("brazzaville_sites", "Sites à Brazzaville (fallback)"),
        ("secondary_ports", "Ports secondaires (fallback)"),
        ("total_ports", "Nombre de ports (fallback)"),
        ("custom", "Autre KPI"),
    ]

    index_page = ParentalKey(
        "pages.PortSiteIndexPage",
        on_delete=models.CASCADE,
        related_name="manual_stats",
    )
    stat_key = models.CharField(
        max_length=50,
        choices=STAT_KEY_CHOICES,
        default="custom",
        verbose_name="Clé KPI",
        help_text="Utiliser une clé calculée uniquement pour le fallback si la donnée automatique est absente.",
    )
    label = models.CharField(max_length=120, verbose_name="Libellé")
    value = models.CharField(max_length=80, verbose_name="Valeur")
    unit = models.CharField(max_length=40, blank=True, verbose_name="Unité")
    reference_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="Date de référence",
    )
    source_note = models.CharField(
        max_length=160,
        blank=True,
        verbose_name="Note de source",
    )
    is_active = models.BooleanField(default=True, verbose_name="Afficher")
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        FieldPanel("stat_key"),
        FieldPanel("label"),
        FieldPanel("value"),
        FieldPanel("unit"),
        FieldPanel("reference_date"),
        FieldPanel("source_note"),
        FieldPanel("is_active"),
    ]

    def __str__(self) -> str:
        return self.label

    class Meta:
        verbose_name = "Site portuaire — KPI manuel"
        verbose_name_plural = "Site portuaire — KPIs manuels"


class PortSitePage(Page):
    """Fiche détaillée d'un site portuaire."""

    PORT_TYPE_CHOICES = [
        ("fluvial", "Port fluvial"),
        ("secondaire", "Port secondaire"),
        ("terminal", "Terminal spécialisé"),
    ]

    port_type = models.CharField(
        max_length=20,
        choices=PORT_TYPE_CHOICES,
        default="fluvial",
        verbose_name="Type de port",
    )
    location = models.CharField(max_length=200, verbose_name="Localisation")
    region = models.CharField(max_length=100, blank=True, verbose_name="Région / Département")
    coordinates_lat = models.DecimalField(
        max_digits=9, decimal_places=6,
        null=True, blank=True,
        verbose_name="Latitude",
    )
    coordinates_lng = models.DecimalField(
        max_digits=9, decimal_places=6,
        null=True, blank=True,
        verbose_name="Longitude",
    )
    intro = RichTextField(verbose_name="Description")
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image principale",
    )
    services_offered = StreamField(
        [("feature", ServiceFeatureBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Services disponibles",
    )
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )
    contact_name = models.CharField(max_length=100, blank=True, verbose_name="Responsable")
    contact_phone = models.CharField(max_length=50, blank=True, verbose_name="Téléphone")
    contact_email = models.EmailField(blank=True, verbose_name="Email")

    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel("port_type"),
            FieldPanel("location"),
            FieldPanel("region"),
            FieldRowPanel([
                FieldPanel("coordinates_lat"),
                FieldPanel("coordinates_lng"),
            ]),
        ], heading="Localisation"),
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("services_offered"),
        FieldPanel("body"),
        MultiFieldPanel([
            FieldPanel("contact_name"),
            FieldPanel("contact_phone"),
            FieldPanel("contact_email"),
        ], heading="Contact du site"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
        index.SearchField("location"),
        index.FilterField("port_type"),
    ]

    parent_page_types = ["pages.PortSiteIndexPage"]

    class Meta:
        verbose_name = "Fiche site portuaire"
        verbose_name_plural = "Sites portuaires"


# =============================================================================
# PRESTATIONS ET SERVICES — Index + Fiche
# =============================================================================
class ServiceIndexPage(Page):
    """Page index des prestations et services."""

    intro = RichTextField(blank=True)
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    subpage_types = ["pages.ServicePage"]
    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page index — Prestations"


class ServicePage(Page):
    """Fiche d'une prestation ou service portuaire."""

    SERVICE_CATEGORY_CHOICES = [
        ("manutention", "Manutention"),
        ("remorquage", "Remorquage & pilotage"),
        ("entreposage", "Entreposage"),
        ("transit", "Transit douanier"),
        ("securite", "Sécurité portuaire"),
        ("logistique", "Logistique"),
        ("autre", "Autre"),
    ]

    category = models.CharField(
        max_length=30,
        choices=SERVICE_CATEGORY_CHOICES,
        verbose_name="Catégorie",
    )
    intro = RichTextField(verbose_name="Description")
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )
    features = StreamField(
        [("feature", ServiceFeatureBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Caractéristiques",
    )
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )
    tariff_page = models.ForeignKey(
        "pages.TariffPage",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Barème de référence",
    )

    content_panels = Page.content_panels + [
        FieldPanel("category"),
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("features"),
        FieldPanel("body"),
        FieldPanel("tariff_page"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
        index.FilterField("category"),
    ]

    parent_page_types = ["pages.ServiceIndexPage"]

    class Meta:
        verbose_name = "Prestation / Service"
        verbose_name_plural = "Prestations et services"


# =============================================================================
# BARÈMES ET TARIFS
# =============================================================================
class TariffPage(Page):
    """Page de barèmes et tarifs portuaires."""

    effective_date = models.DateField(verbose_name="Date d'entrée en vigueur")
    intro = RichTextField(blank=True, verbose_name="Introduction")
    tariff_tables = StreamField(
        [("tariff_table", TariffTableBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Tableaux de tarifs",
    )
    pdf_document = models.ForeignKey(
        "wagtaildocs.Document",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Version PDF téléchargeable",
    )
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )

    content_panels = Page.content_panels + [
        FieldPanel("effective_date"),
        FieldPanel("intro"),
        FieldPanel("tariff_tables"),
        FieldPanel("pdf_document"),
        FieldPanel("body"),
    ]

    parent_page_types = ["pages.HomePage", "pages.ServiceIndexPage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Barème / Tarifs"
        verbose_name_plural = "Barèmes et tarifs"


# =============================================================================
# TEXTES OFFICIELS — Index + Fiche
# =============================================================================
class OfficialTextIndexPage(Page):
    """Page index des textes officiels et réglementaires."""

    intro = RichTextField(blank=True)
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )

    content_panels = Page.content_panels + [
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    subpage_types = ["pages.OfficialTextPage"]
    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page index — Textes officiels"


class OfficialTextPage(Page):
    """Fiche d'un texte officiel (décret, arrêté, circulaire, etc.)."""

    TEXT_TYPE_CHOICES = [
        ("loi", "Loi"),
        ("decret", "Décret"),
        ("arrete", "Arrêté"),
        ("circulaire", "Circulaire"),
        ("note", "Note de service"),
        ("convention", "Convention"),
        ("autre", "Autre"),
    ]

    reference_number = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Numéro de référence",
        help_text="Ex : Décret n° 2023-015",
    )
    text_type = models.CharField(
        max_length=20,
        choices=TEXT_TYPE_CHOICES,
        verbose_name="Type de texte",
    )
    publication_date = models.DateField(verbose_name="Date de publication / signature")
    issuing_authority = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Autorité émettrice",
    )
    intro = RichTextField(blank=True, verbose_name="Résumé")
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )
    document = models.ForeignKey(
        "wagtaildocs.Document",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Document PDF",
    )
    is_in_force = models.BooleanField(
        default=True,
        verbose_name="En vigueur",
    )

    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel("text_type"),
            FieldPanel("reference_number"),
            FieldPanel("publication_date"),
            FieldPanel("issuing_authority"),
            FieldPanel("is_in_force"),
        ], heading="Identification"),
        FieldPanel("intro"),
        FieldPanel("body"),
        FieldPanel("document"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
        index.SearchField("reference_number"),
        index.FilterField("text_type"),
        index.FilterField("publication_date"),
    ]

    parent_page_types = ["pages.OfficialTextIndexPage"]

    class Meta:
        verbose_name = "Texte officiel"
        verbose_name_plural = "Textes officiels"
        ordering = ["-publication_date"]


# =============================================================================
# PUBLICATIONS ET RAPPORTS — Index + Fiche
# =============================================================================

class PublicationTag(TaggedItemBase):
    content_object = ParentalKey(
        "pages.PublicationPage",
        on_delete=models.CASCADE,
        related_name="tagged_items",
    )


class PublicationIndexPage(Page):
    """Page index des publications et rapports."""

    intro = RichTextField(blank=True)
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    subpage_types = ["pages.PublicationPage"]
    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page index — Publications"


class PublicationPage(Page):
    """Fiche d'une publication officielle (rapport annuel, étude, etc.)."""

    PUB_TYPE_CHOICES = [
        ("rapport_annuel", "Rapport annuel"),
        ("rapport_activite", "Rapport d'activité"),
        ("etude", "Étude"),
        ("statistiques", "Statistiques"),
        ("bulletin", "Bulletin d'information"),
        ("appel_offre", "Appel d'offres"),
        ("autre", "Autre"),
    ]

    pub_type = models.CharField(
        max_length=30,
        choices=PUB_TYPE_CHOICES,
        verbose_name="Type de publication",
    )
    publication_date = models.DateField(verbose_name="Date de publication")
    issuing_direction = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Direction émettrice",
    )
    intro = RichTextField(verbose_name="Résumé")
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image de couverture",
    )
    document = models.ForeignKey(
        "wagtaildocs.Document",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Fichier PDF",
    )
    tags = ClusterTaggableManager(through=PublicationTag, blank=True)
    is_featured = models.BooleanField(default=False, verbose_name="À la une")

    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel("pub_type"),
            FieldPanel("publication_date"),
            FieldPanel("issuing_direction"),
            FieldPanel("is_featured"),
        ], heading="Identification"),
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
        FieldPanel("document"),
        FieldPanel("tags"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
        index.FilterField("pub_type"),
        index.FilterField("publication_date"),
    ]

    parent_page_types = ["pages.PublicationIndexPage"]

    class Meta:
        verbose_name = "Publication"
        verbose_name_plural = "Publications"
        ordering = ["-publication_date"]


# =============================================================================
# ACTUALITÉS — Index + Article
# =============================================================================

class NewsTag(TaggedItemBase):
    content_object = ParentalKey(
        "pages.NewsPage",
        on_delete=models.CASCADE,
        related_name="tagged_items",
    )


@register_snippet
class NewsCategory(models.Model):
    """Catégorie d'actualité."""
    name = models.CharField(max_length=100, verbose_name="Nom")
    slug = models.SlugField(unique=True)
    color = models.CharField(
        max_length=20,
        blank=True,
        default="blue",
        verbose_name="Couleur (classe CSS)",
    )

    panels = [
        FieldPanel("name"),
        FieldPanel("slug"),
        FieldPanel("color"),
    ]

    def __str__(self) -> str:
        return self.name

    class Meta:
        verbose_name = "Catégorie d'actualité"
        verbose_name_plural = "Catégories d'actualités"
        ordering = ["name"]


class NewsIndexPage(Page):
    """Page index des actualités."""

    intro = RichTextField(blank=True)
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    content_panels = Page.content_panels + [
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    subpage_types = ["pages.NewsPage"]
    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page index — Actualités"


class NewsPage(Page):
    """Article d'actualité du PABPS."""

    news_date = models.DateField(verbose_name="Date de l'actualité")
    category = models.ForeignKey(
        NewsCategory,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="news",
        verbose_name="Catégorie",
    )
    author = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Auteur / Service",
        default="Direction de la Communication",
    )
    intro = RichTextField(verbose_name="Chapeau / Résumé")
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        verbose_name="Corps de l'article",
    )
    cover_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image principale",
    )
    tags = ClusterTaggableManager(through=NewsTag, blank=True)
    is_featured = models.BooleanField(default=False, verbose_name="À la une")

    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel("news_date"),
            FieldPanel("category"),
            FieldPanel("author"),
            FieldPanel("is_featured"),
        ], heading="Informations"),
        FieldPanel("cover_image"),
        FieldPanel("intro"),
        FieldPanel("body"),
        FieldPanel("tags"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
        index.FilterField("news_date"),
        index.FilterField("category"),
    ]

    parent_page_types = ["pages.NewsIndexPage"]

    class Meta:
        verbose_name = "Article d'actualité"
        verbose_name_plural = "Actualités"
        ordering = ["-news_date"]


# =============================================================================
# APPELS D'OFFRES — Index + Fiche
# =============================================================================
class TenderIndexPage(Page):
    """Page index des appels d'offres."""

    intro = RichTextField(blank=True)
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )

    content_panels = Page.content_panels + [
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    subpage_types = ["pages.TenderPage"]
    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page index — Appels d'offres"


class TenderPage(Page):
    """Fiche d'un appel d'offres."""

    TENDER_STATUS_CHOICES = [
        ("ouvert", "Ouvert"),
        ("clos", "Clôturé"),
        ("attribue", "Attribué"),
        ("annule", "Annulé"),
    ]

    reference = models.CharField(
        max_length=100,
        verbose_name="Référence",
        help_text="Ex : DAO-2024-001",
    )
    tender_date = models.DateField(verbose_name="Date de publication")
    deadline = models.DateField(verbose_name="Date limite de dépôt")
    status = models.CharField(
        max_length=20,
        choices=TENDER_STATUS_CHOICES,
        default="ouvert",
        verbose_name="Statut",
    )
    category = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Domaine / Catégorie",
    )
    estimated_value = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Valeur estimée (FCFA)",
    )
    intro = RichTextField(verbose_name="Objet de l'appel d'offres")
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Conditions et modalités",
    )
    documents = StreamField(
        [("document", DocumentChooserBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Documents à télécharger",
    )

    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel("reference"),
            FieldPanel("category"),
            FieldPanel("tender_date"),
            FieldPanel("deadline"),
            FieldPanel("status"),
            FieldPanel("estimated_value"),
        ], heading="Identification"),
        FieldPanel("intro"),
        FieldPanel("body"),
        FieldPanel("documents"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
        index.SearchField("reference"),
        index.FilterField("status"),
        index.FilterField("deadline"),
    ]

    parent_page_types = ["pages.TenderIndexPage"]

    class Meta:
        verbose_name = "Appel d'offres"
        verbose_name_plural = "Appels d'offres"
        ordering = ["-tender_date"]


# =============================================================================
# CENTRE DOCUMENTAIRE — Page index
# =============================================================================
class DocumentIndexPage(Page):
    """Page index du centre documentaire."""

    intro = RichTextField(blank=True)
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
        verbose_name="Contenu éditorial complémentaire",
    )

    content_panels = Page.content_panels + [
        FieldPanel("intro"),
        FieldPanel("body"),
    ]

    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Centre documentaire"


# =============================================================================
# PAGE CONTACT
# =============================================================================
class ContactPage(Page):
    """Page de contact institutionnel."""

    intro = RichTextField(blank=True, verbose_name="Introduction")
    address = RichTextField(blank=True, verbose_name="Adresse physique")
    phone = models.CharField(max_length=50, blank=True, verbose_name="Téléphone")
    fax = models.CharField(max_length=50, blank=True, verbose_name="Fax")
    email = models.EmailField(blank=True, verbose_name="Email")
    map_embed_url = models.URLField(
        blank=True,
        verbose_name="URL de la carte (iframe Google Maps / OpenStreetMap)",
    )
    office_hours = RichTextField(
        blank=True,
        verbose_name="Horaires d'ouverture",
    )
    body = StreamField(
        StandardContentStreamBlock(),
        use_json_field=True,
        blank=True,
    )

    content_panels = Page.content_panels + [
        FieldPanel("intro"),
        MultiFieldPanel([
            FieldPanel("address"),
            FieldPanel("phone"),
            FieldPanel("fax"),
            FieldPanel("email"),
            FieldPanel("office_hours"),
            FieldPanel("map_embed_url"),
        ], heading="Coordonnées"),
        FieldPanel("body"),
    ]

    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "Page contact"


# =============================================================================
# PAGE FAQ
# =============================================================================
class FAQPage(Page):
    """Page de questions fréquemment posées."""

    intro = RichTextField(blank=True, verbose_name="Introduction")
    faqs = StreamField(
        [("faq", FAQItemBlock())],
        use_json_field=True,
        blank=True,
        verbose_name="Questions / Réponses",
    )

    content_panels = Page.content_panels + [
        FieldPanel("intro"),
        FieldPanel("faqs"),
    ]

    search_fields = Page.search_fields + [
        index.SearchField("intro"),
    ]

    max_count = 1
    parent_page_types = ["pages.HomePage", "wagtailcore.Page"]

    class Meta:
        verbose_name = "FAQ"
