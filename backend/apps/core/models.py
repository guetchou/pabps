# =============================================================================
# PABPS — Modèles Core
# Paramètres du site, navigation, footer, bannières
# =============================================================================

from django.conf import settings
from django.core.cache import cache
from django.db import models
from modelcluster.fields import ParentalKey
from modelcluster.models import ClusterableModel
from wagtail.admin.panels import FieldPanel, InlinePanel, MultiFieldPanel, ObjectList, TabbedInterface
from wagtail.contrib.settings.models import BaseSiteSetting, register_setting
from wagtail.fields import RichTextField
from wagtail.images.models import AbstractImage, AbstractRendition
from wagtail.models import Orderable
from wagtail.snippets.models import register_snippet


# =============================================================================
# Paramètres globaux du site (singleton par site Wagtail)
# =============================================================================
@register_setting(icon="cogs")
class SiteSettings(BaseSiteSetting):
    """Paramètres institutionnels globaux du portail PABPS."""

    # Identité
    site_name = models.CharField(
        max_length=255,
        default="Port Autonome de Brazzaville et Ports Secondaires",
        verbose_name="Nom du site",
    )
    site_tagline = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Slogan / Accroche",
        help_text="Ex : Connecter le Congo au monde",
    )
    logo = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Logo principal",
    )
    favicon = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Favicon",
    )

    # Coordonnées institutionnelles
    contact_email = models.EmailField(
        blank=True,
        verbose_name="Email de contact public",
    )
    contact_phone = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="Téléphone principal",
    )
    contact_address = models.TextField(
        blank=True,
        verbose_name="Adresse physique",
    )
    contact_po_box = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Boîte postale",
    )
    contact_whatsapp = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="Numéro WhatsApp Business",
        help_text="Format international sans espaces : +242XXXXXXXXX",
    )
    contact_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Page de contact",
        help_text="Page interne utilisée pour les CTA de contact globaux.",
    )

    # Réseaux sociaux
    social_facebook = models.URLField(blank=True, verbose_name="Facebook")
    social_linkedin = models.URLField(blank=True, verbose_name="LinkedIn")
    social_twitter = models.URLField(blank=True, verbose_name="Twitter / X")
    social_youtube = models.URLField(blank=True, verbose_name="YouTube")

    # Analytics & SEO global
    google_analytics_id = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="Google Analytics ID",
        help_text="Ex : G-XXXXXXXXXX",
    )
    default_og_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Image Open Graph par défaut",
    )

    # Mentions légales (texte court pour le footer)
    footer_legal_text = models.CharField(
        max_length=500,
        blank=True,
        verbose_name="Mention légale footer",
        default="© Port Autonome de Brazzaville et Ports Secondaires. Tous droits réservés.",
    )
    eco_badge_logo = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Logo label écologique",
    )
    eco_badge_text = models.CharField(
        max_length=120,
        blank=True,
        default="Objectif Zéro Pollution",
        verbose_name="Texte label écologique",
    )
    eco_commitment_text = models.CharField(
        max_length=255,
        blank=True,
        default="Port engagé dans la transition écologique fluviale",
        verbose_name="Mention engagement écologique",
    )
    footer_cta_title = models.CharField(
        max_length=160,
        blank=True,
        default="Une question ou une demande ?",
        verbose_name="Titre CTA footer",
    )
    footer_cta_text = models.CharField(
        max_length=255,
        blank=True,
        default="Notre équipe opérationnelle vous répond sous 24h.",
        verbose_name="Texte CTA footer",
    )
    footer_cta_button_label = models.CharField(
        max_length=80,
        blank=True,
        default="Nous contacter",
        verbose_name="Libellé bouton CTA footer",
    )
    header_search_enabled = models.BooleanField(
        default=True,
        verbose_name="Activer la recherche dans le header",
    )
    header_search_button_label = models.CharField(
        max_length=80,
        blank=True,
        default="Rechercher",
        verbose_name="Libellé bouton recherche",
    )
    header_search_placeholder = models.CharField(
        max_length=180,
        blank=True,
        default="Rechercher dans le portail PABPS...",
        verbose_name="Placeholder recherche",
    )
    header_search_submit_label = models.CharField(
        max_length=120,
        blank=True,
        default="Lancer la recherche",
        verbose_name="Libellé action recherche",
    )
    header_language_label = models.CharField(
        max_length=20,
        blank=True,
        verbose_name="Libellé langue utilitaire",
        help_text="Ex : EN",
    )
    header_language_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="URL langue utilitaire",
        help_text="Ex : /en/ ou lien externe vers une autre version.",
    )

    panels = [
        MultiFieldPanel([
            FieldPanel("site_name"),
            FieldPanel("site_tagline"),
            FieldPanel("logo"),
            FieldPanel("favicon"),
        ], heading="Identité"),
        MultiFieldPanel([
            FieldPanel("contact_email"),
            FieldPanel("contact_phone"),
            FieldPanel("contact_whatsapp"),
            FieldPanel("contact_page"),
            FieldPanel("contact_address"),
            FieldPanel("contact_po_box"),
        ], heading="Coordonnées"),
        MultiFieldPanel([
            FieldPanel("social_facebook"),
            FieldPanel("social_linkedin"),
            FieldPanel("social_twitter"),
            FieldPanel("social_youtube"),
        ], heading="Réseaux sociaux"),
        MultiFieldPanel([
            FieldPanel("google_analytics_id"),
            FieldPanel("default_og_image"),
            FieldPanel("footer_legal_text"),
            FieldPanel("footer_cta_title"),
            FieldPanel("footer_cta_text"),
            FieldPanel("footer_cta_button_label"),
            FieldPanel("header_search_enabled"),
            FieldPanel("header_search_button_label"),
            FieldPanel("header_search_placeholder"),
            FieldPanel("header_search_submit_label"),
            FieldPanel("header_language_label"),
            FieldPanel("header_language_url"),
        ], heading="SEO & Pied de page"),
        MultiFieldPanel([
            FieldPanel("eco_badge_logo"),
            FieldPanel("eco_badge_text"),
            FieldPanel("eco_commitment_text"),
        ], heading="Transition écologique"),
    ]

    class Meta:
        verbose_name = "Paramètres du site"


# =============================================================================
# Navigation principale (snippet)
# =============================================================================
@register_snippet
class NavigationMenu(ClusterableModel):
    """Menu de navigation (plusieurs menus possibles : principal, footer, etc.)."""

    MENU_CHOICES = [
        ("main", "Navigation principale"),
        ("utility", "Navigation utilitaire"),
        ("footer_col1", "Footer — Colonne 1"),
        ("footer_col2", "Footer — Colonne 2"),
        ("footer_col3", "Footer — Colonne 3"),
        ("footer_legal", "Footer — Liens légaux"),
    ]

    slug = models.SlugField(
        unique=True,
        choices=MENU_CHOICES,
        verbose_name="Identifiant",
    )
    title = models.CharField(max_length=100, verbose_name="Titre")

    panels = [
        FieldPanel("title"),
        FieldPanel("slug"),
        InlinePanel("items", label="Éléments"),
    ]

    def __str__(self) -> str:
        return self.title

    class Meta:
        verbose_name = "Menu de navigation"
        verbose_name_plural = "Menus de navigation"


class NavigationItem(Orderable, ClusterableModel):
    """Élément de menu éditorial avec support de méga-menu."""

    LAYOUT_TYPE_CHOICES = [
        ("simple", "Dropdown simple"),
        ("mega", "Méga-menu"),
    ]

    menu = ParentalKey(
        NavigationMenu,
        on_delete=models.CASCADE,
        related_name="items",
    )
    parent = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="children",
        verbose_name="Élément parent (optionnel)",
        help_text="Laisser vide pour une rubrique racine. Choisir une racine pour créer une colonne. Choisir une colonne pour créer un lien.",
    )
    title = models.CharField(max_length=100, verbose_name="Intitulé")
    # Lien soit vers une page Wagtail, soit vers une URL externe
    link_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Lien page interne",
    )
    link_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Lien URL externe",
    )
    open_in_new_tab = models.BooleanField(
        default=False,
        verbose_name="Ouvrir dans un nouvel onglet",
    )
    is_highlighted = models.BooleanField(
        default=False,
        verbose_name="Mise en avant (bouton CTA)",
    )
    icon = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="Icône (nom Lucide)",
        help_text="Ex : FileText, Phone, Download",
    )
    description = models.TextField(
        blank=True,
        verbose_name="Description courte",
        help_text="Texte d'appui pour les sections ou liens du méga-menu.",
    )
    audience = models.CharField(
        max_length=80,
        blank=True,
        verbose_name="Audience",
        help_text="Ex : voyageurs, logisticiens, investisseurs.",
    )
    layout_type = models.CharField(
        max_length=20,
        choices=LAYOUT_TYPE_CHOICES,
        default="simple",
        verbose_name="Type d'affichage",
        help_text="Utiliser 'Méga-menu' sur une rubrique racine. Les sections et liens internes peuvent rester en mode simple.",
    )
    summary = models.TextField(
        blank=True,
        verbose_name="Résumé éditorial",
        help_text="Accroche affichée dans la colonne d'introduction du méga-menu.",
    )
    cta_primary_label = models.CharField(
        max_length=120,
        blank=True,
        verbose_name="CTA principal — libellé",
    )
    cta_primary_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="CTA principal — page interne",
    )
    cta_primary_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="CTA principal — URL externe",
    )
    cta_secondary_label = models.CharField(
        max_length=120,
        blank=True,
        verbose_name="CTA secondaire — libellé",
    )
    cta_secondary_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="CTA secondaire — page interne",
    )
    cta_secondary_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="CTA secondaire — URL externe",
    )
    promo_title = models.CharField(
        max_length=160,
        blank=True,
        verbose_name="Carte promo — titre",
    )
    promo_description = models.TextField(
        blank=True,
        verbose_name="Carte promo — description",
    )
    promo_image = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Carte promo — image",
    )
    promo_cta_label = models.CharField(
        max_length=120,
        blank=True,
        verbose_name="Carte promo — CTA",
    )
    promo_cta_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Carte promo — page interne",
    )
    promo_cta_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Carte promo — URL externe",
    )

    panels = [
        FieldPanel("parent"),
        FieldPanel("title"),
        FieldPanel("link_page"),
        FieldPanel("link_url"),
        FieldPanel("open_in_new_tab"),
        FieldPanel("is_highlighted"),
        FieldPanel("icon"),
        FieldPanel("description"),
        FieldPanel("audience"),
        MultiFieldPanel(
            [
                FieldPanel("layout_type"),
                FieldPanel("summary"),
                FieldPanel("cta_primary_label"),
                FieldPanel("cta_primary_page"),
                FieldPanel("cta_primary_url"),
                FieldPanel("cta_secondary_label"),
                FieldPanel("cta_secondary_page"),
                FieldPanel("cta_secondary_url"),
            ],
            heading="Méga-menu — résumé et CTA",
        ),
        MultiFieldPanel(
            [
                FieldPanel("promo_title"),
                FieldPanel("promo_description"),
                FieldPanel("promo_image"),
                FieldPanel("promo_cta_label"),
                FieldPanel("promo_cta_page"),
                FieldPanel("promo_cta_url"),
            ],
            heading="Méga-menu — carte promotionnelle",
        ),
        InlinePanel("quick_links", label="Accès rapides"),
        InlinePanel("data_widgets", label="Widgets de données"),
    ]

    def get_url(self) -> str:
        """Retourne l'URL résolue (page interne ou URL externe)."""
        if self.link_page:
            return self.link_page.url
        return self.link_url

    def resolve_optional_url(self, page, url: str) -> str:
        if page:
            return page.url
        return url or ""

    def __str__(self) -> str:
        return self.title

    class Meta:
        verbose_name = "Élément de navigation"
        verbose_name_plural = "Éléments de navigation"


class NavigationQuickLink(Orderable):
    """Accès rapide rattaché à une rubrique racine du méga-menu."""

    parent_item = ParentalKey(
        NavigationItem,
        on_delete=models.CASCADE,
        related_name="quick_links",
    )
    title = models.CharField(max_length=120, verbose_name="Libellé")
    description = models.CharField(
        max_length=180,
        blank=True,
        verbose_name="Description courte",
    )
    icon = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="Icône (nom Lucide)",
    )
    link_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Lien page interne",
    )
    link_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Lien URL externe",
    )
    is_highlighted = models.BooleanField(
        default=False,
        verbose_name="Mise en avant",
    )

    panels = [
        FieldPanel("title"),
        FieldPanel("description"),
        FieldPanel("icon"),
        FieldPanel("link_page"),
        FieldPanel("link_url"),
        FieldPanel("is_highlighted"),
    ]

    def get_url(self) -> str:
        if self.link_page:
            return self.link_page.url
        return self.link_url

    def __str__(self) -> str:
        return self.title

    class Meta:
        verbose_name = "Accès rapide"
        verbose_name_plural = "Accès rapides"


class NavigationDataWidget(Orderable):
    """Widget de données affichable dans un méga-menu."""

    WIDGET_TYPE_CHOICES = [
        ("active_vessels", "Bateaux actifs"),
        ("river_level", "Niveau du fleuve"),
        ("next_departure", "Prochain départ"),
        ("latest_notice", "Dernier avis"),
        ("open_tenders", "Appels d'offres ouverts"),
        ("service_status", "Statut de service"),
    ]

    parent_item = ParentalKey(
        NavigationItem,
        on_delete=models.CASCADE,
        related_name="data_widgets",
    )
    widget_type = models.CharField(
        max_length=40,
        choices=WIDGET_TYPE_CHOICES,
        default="service_status",
        verbose_name="Type de widget",
    )
    title = models.CharField(max_length=120, verbose_name="Titre")
    source_key = models.CharField(
        max_length=80,
        blank=True,
        verbose_name="Clé source",
        help_text="Ex : active_vessels, river_level, next_departure, open_tenders.",
    )
    value_override = models.CharField(
        max_length=120,
        blank=True,
        verbose_name="Valeur manuelle (fallback)",
    )
    unit = models.CharField(
        max_length=30,
        blank=True,
        verbose_name="Unité",
    )
    status = models.CharField(
        max_length=40,
        blank=True,
        verbose_name="Statut / badge",
    )
    link_page = models.ForeignKey(
        "wagtailcore.Page",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Lien page interne",
    )
    link_url = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Lien URL externe",
    )

    panels = [
        FieldPanel("widget_type"),
        FieldPanel("title"),
        FieldPanel("source_key"),
        FieldPanel("value_override"),
        FieldPanel("unit"),
        FieldPanel("status"),
        FieldPanel("link_page"),
        FieldPanel("link_url"),
    ]

    def get_url(self) -> str:
        if self.link_page:
            return self.link_page.url
        return self.link_url

    def __str__(self) -> str:
        return self.title

    class Meta:
        verbose_name = "Widget de navigation"
        verbose_name_plural = "Widgets de navigation"


# =============================================================================
# Bannière d'alerte / annonce globale (snippet)
# =============================================================================
@register_snippet
class SiteBanner(models.Model):
    """Bannière d'alerte ou d'annonce affichée en haut du site."""

    BANNER_TYPE_CHOICES = [
        ("info", "Information"),
        ("warning", "Avertissement"),
        ("success", "Succès"),
    ]

    message = models.CharField(max_length=300, verbose_name="Message")
    banner_type = models.CharField(
        max_length=20,
        choices=BANNER_TYPE_CHOICES,
        default="info",
        verbose_name="Type",
    )
    link_url = models.CharField(max_length=255, blank=True, verbose_name="Lien (optionnel)")
    link_label = models.CharField(max_length=100, blank=True, verbose_name="Libellé du lien")
    is_active = models.BooleanField(default=True, verbose_name="Actif")
    start_date = models.DateTimeField(null=True, blank=True, verbose_name="Date de début")
    end_date = models.DateTimeField(null=True, blank=True, verbose_name="Date de fin")

    panels = [
        FieldPanel("message"),
        FieldPanel("banner_type"),
        FieldPanel("link_url"),
        FieldPanel("link_label"),
        FieldPanel("is_active"),
        MultiFieldPanel([
            FieldPanel("start_date"),
            FieldPanel("end_date"),
        ], heading="Planification"),
    ]

    def __str__(self) -> str:
        return self.message[:60]

    class Meta:
        verbose_name = "Bannière du site"
        verbose_name_plural = "Bannières du site"


# =============================================================================
# Sources de données Smart Port (CMS interne)
# =============================================================================
@register_snippet
class PortCommunityRoleData(ClusterableModel):
    """Données PCS éditables par rôle métier."""

    ROLE_CHOICES = [
        ("armateur", "Armateur"),
        ("chargeur", "Chargeur"),
        ("passager", "Passager"),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        unique=True,
        verbose_name="Profil métier",
    )
    label = models.CharField(
        max_length=120,
        verbose_name="Libellé affiché",
    )
    is_active = models.BooleanField(default=True, verbose_name="Actif")
    source_note = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Note de source",
        help_text="Ex: Données consolidées PCS interne.",
    )
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        FieldPanel("role"),
        FieldPanel("label"),
        FieldPanel("is_active"),
        FieldPanel("source_note"),
        InlinePanel("kpis", label="KPIs"),
        InlinePanel("workflow_steps", label="Étapes du workflow"),
    ]

    def __str__(self) -> str:
        return f"{self.get_role_display()} — {self.label}"

    class Meta:
        verbose_name = "PCS — Données par profil"
        verbose_name_plural = "PCS — Données par profil"


class PortCommunityRoleKPI(Orderable):
    """Indicateur KPI d'un profil PCS."""

    role_data = ParentalKey(
        PortCommunityRoleData,
        on_delete=models.CASCADE,
        related_name="kpis",
    )
    label = models.CharField(max_length=120, verbose_name="Libellé")
    value = models.CharField(max_length=120, verbose_name="Valeur")

    panels = [
        FieldPanel("label"),
        FieldPanel("value"),
    ]

    def __str__(self) -> str:
        return f"{self.label}: {self.value}"

    class Meta:
        verbose_name = "PCS — KPI"
        verbose_name_plural = "PCS — KPIs"


class PortCommunityWorkflowStep(Orderable):
    """Étape du workflow par profil PCS."""

    role_data = ParentalKey(
        PortCommunityRoleData,
        on_delete=models.CASCADE,
        related_name="workflow_steps",
    )
    step = models.CharField(max_length=255, verbose_name="Étape")

    panels = [FieldPanel("step")]

    def __str__(self) -> str:
        return self.step

    class Meta:
        verbose_name = "PCS — Étape workflow"
        verbose_name_plural = "PCS — Étapes workflow"


@register_snippet
class PortDataDataset(ClusterableModel):
    """Dataset de l'observatoire économique (Port Data)."""

    title = models.CharField(
        max_length=160,
        default="Observatoire économique PABPS",
        verbose_name="Titre",
    )
    is_active = models.BooleanField(default=True, verbose_name="Actif")
    source = models.CharField(
        max_length=255,
        default="PABPS - Observatoire économique",
        verbose_name="Source des données",
    )
    unit = models.CharField(
        max_length=60,
        default="kilo-tonnes",
        verbose_name="Unité",
    )
    generated_at_override = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Date de génération (optionnelle)",
    )
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        FieldPanel("title"),
        FieldPanel("is_active"),
        FieldPanel("source"),
        FieldPanel("unit"),
        FieldPanel("generated_at_override"),
        InlinePanel("series_points", label="Séries annuelles"),
    ]

    def __str__(self) -> str:
        return self.title

    class Meta:
        verbose_name = "Port Data — Dataset"
        verbose_name_plural = "Port Data — Datasets"


class PortDataSeriesPoint(Orderable):
    """Point annuel de tonnage par segment."""

    dataset = ParentalKey(
        PortDataDataset,
        on_delete=models.CASCADE,
        related_name="series_points",
    )
    year = models.PositiveIntegerField(verbose_name="Année")
    bois = models.PositiveIntegerField(default=0, verbose_name="Bois")
    hydrocarbures = models.PositiveIntegerField(default=0, verbose_name="Hydrocarbures")
    vivriers = models.PositiveIntegerField(default=0, verbose_name="Produits vivriers")

    panels = [
        FieldPanel("year"),
        FieldPanel("bois"),
        FieldPanel("hydrocarbures"),
        FieldPanel("vivriers"),
    ]

    def __str__(self) -> str:
        return str(self.year)

    class Meta:
        verbose_name = "Port Data — Point annuel"
        verbose_name_plural = "Port Data — Points annuels"
        unique_together = [("dataset", "year")]


@register_snippet
class HydrologyBulletin(ClusterableModel):
    """Bulletin hydrologique éditable pour la vigilance de navigation."""

    title = models.CharField(
        max_length=160,
        default="Bulletin hydrologique PABPS",
        verbose_name="Titre",
    )
    is_active = models.BooleanField(default=True, verbose_name="Actif")
    source = models.CharField(
        max_length=255,
        default="PABPS - Observatoire hydrologique",
        verbose_name="Source",
    )
    vigilance_margin = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        default=0.20,
        verbose_name="Marge vigilance (m)",
        help_text="Ex: 0.20 => vigilance si niveau < seuil + 0.20 m.",
    )
    generated_at_override = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Date de génération (optionnelle)",
    )
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        FieldPanel("title"),
        FieldPanel("is_active"),
        FieldPanel("source"),
        FieldPanel("vigilance_margin"),
        FieldPanel("generated_at_override"),
        InlinePanel("station_readings", label="Stations"),
    ]

    def __str__(self) -> str:
        return self.title

    class Meta:
        verbose_name = "Hydrologie — Bulletin"
        verbose_name_plural = "Hydrologie — Bulletins"


class HydrologyStationReading(Orderable):
    """Relevé de niveau d'eau par station."""

    bulletin = ParentalKey(
        HydrologyBulletin,
        on_delete=models.CASCADE,
        related_name="station_readings",
    )
    station = models.CharField(max_length=120, verbose_name="Station")
    level = models.DecimalField(max_digits=6, decimal_places=2, verbose_name="Niveau actuel (m)")
    threshold = models.DecimalField(max_digits=6, decimal_places=2, verbose_name="Seuil critique (m)")

    panels = [
        FieldPanel("station"),
        FieldPanel("level"),
        FieldPanel("threshold"),
    ]

    def __str__(self) -> str:
        return self.station

    class Meta:
        verbose_name = "Hydrologie — Station"
        verbose_name_plural = "Hydrologie — Stations"
        unique_together = [("bulletin", "station")]


@register_snippet
class PassengerCarrier(models.Model):
    """Compagnie publiée dans le répertoire trafic fluvial."""

    SERVICE_CHOICES = [
        ("traversee", "Traversée internationale"),
        ("interieur", "Liaison intérieure"),
        ("mixte", "Mixte"),
    ]
    UPDATE_CHANNEL_CHOICES = [
        ("cms", "Mise à jour CMS"),
        ("operations", "Service opérations"),
        ("operator", "Déclaration opérateur"),
    ]
    DATA_CONFIDENCE_CHOICES = [
        ("confirmee", "Confirmée"),
        ("verifiee", "Vérifiée"),
        ("indicative", "Indicative"),
    ]

    name = models.CharField(max_length=160, verbose_name="Nom de la compagnie")
    service_type = models.CharField(
        max_length=20,
        choices=SERVICE_CHOICES,
        default="interieur",
        verbose_name="Type de service",
    )
    route = models.CharField(
        max_length=200,
        verbose_name="Liaison principale",
        help_text="Ex: Brazzaville ↔ Kinshasa",
    )
    license_reference = models.CharField(
        max_length=120,
        blank=True,
        verbose_name="Référence d'agrément",
    )
    contact_phone = models.CharField(
        max_length=60,
        blank=True,
        verbose_name="Téléphone",
    )
    contact_email = models.EmailField(
        blank=True,
        verbose_name="Email",
    )
    emergency_phone = models.CharField(
        max_length=60,
        blank=True,
        verbose_name="Téléphone d'urgence",
    )
    operating_days = models.CharField(
        max_length=160,
        blank=True,
        verbose_name="Jours / plages de desserte",
        help_text="Ex: Lun-Sam 06h-18h",
    )
    service_area = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Zone desservie",
        help_text="Ex: Brazzaville, Kinshasa, axe nord Congo",
    )
    validity_start = models.DateField(
        null=True,
        blank=True,
        verbose_name="Début de validité",
    )
    validity_end = models.DateField(
        null=True,
        blank=True,
        verbose_name="Fin de validité / agrément",
    )
    last_verified_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Dernière vérification",
    )
    update_channel = models.CharField(
        max_length=20,
        choices=UPDATE_CHANNEL_CHOICES,
        default="cms",
        verbose_name="Canal de mise à jour",
    )
    data_confidence = models.CharField(
        max_length=20,
        choices=DATA_CONFIDENCE_CHOICES,
        default="verifiee",
        verbose_name="Niveau de confiance",
    )
    safety_note = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Note sécurité",
        help_text="Ex: Gilets obligatoires – contrôle surcharge renforcé",
    )
    display_order = models.PositiveIntegerField(default=0, verbose_name="Ordre d'affichage")
    is_active = models.BooleanField(default=True, verbose_name="Actif")
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        FieldPanel("name"),
        FieldPanel("service_type"),
        FieldPanel("route"),
        FieldPanel("license_reference"),
        FieldPanel("contact_phone"),
        FieldPanel("contact_email"),
        FieldPanel("emergency_phone"),
        FieldPanel("operating_days"),
        FieldPanel("service_area"),
        FieldPanel("validity_start"),
        FieldPanel("validity_end"),
        FieldPanel("last_verified_at"),
        FieldPanel("update_channel"),
        FieldPanel("data_confidence"),
        FieldPanel("safety_note"),
        FieldPanel("display_order"),
        FieldPanel("is_active"),
    ]

    def __str__(self) -> str:
        return self.name

    class Meta:
        verbose_name = "Trafic fluvial — Compagnie"
        verbose_name_plural = "Trafic fluvial — Compagnies"
        ordering = ["display_order", "name"]


@register_snippet
class VesselMovement(models.Model):
    """Rotation de bateaux — Beach Brazzaville (saisie manuelle PABPS)."""

    BOARD_VIEW_CHOICES = [
        ("departure", "Départ"),
        ("arrival", "Arrivée"),
    ]
    SERVICE_MODE_CHOICES = [
        ("passagers", "Passagers"),
        ("fret", "Fret"),
        ("mixte", "Mixte"),
    ]
    COMMERCIAL_STATUS_CHOICES = [
        ("prevu", "Prévu"),
        ("embarquement_ouvert", "Embarquement ouvert"),
        ("embarquement_en_cours", "Embarquement en cours"),
        ("embarquement_clos", "Embarquement clos"),
        ("retarde", "Retardé"),
        ("annule", "Annulé"),
    ]
    STATUS_CHOICES = [
        ("programme", "Programmé"),
        ("a_quai", "À quai"),
        ("pret_depart", "Prêt départ"),
        ("demarre", "Démarré"),
        ("en_route", "En route"),
        ("arrive", "Arrivé"),
        ("termine", "Terminé"),
    ]
    UPDATE_CHANNEL_CHOICES = [
        ("ops_desk", "Poste opérations"),
        ("radio", "Radio / quai"),
        ("operator", "Déclaration opérateur"),
    ]
    DATA_CONFIDENCE_CHOICES = [
        ("confirmee", "Confirmée"),
        ("verifiee", "Vérifiée"),
        ("indicative", "Indicative"),
    ]
    ALERT_LEVEL_CHOICES = [
        ("normal", "Normal"),
        ("attention", "Attention"),
        ("urgent", "Urgent"),
    ]

    vessel_name = models.CharField(max_length=160, verbose_name="Nom du bateau")
    route = models.CharField(
        max_length=200,
        verbose_name="Liaison",
        help_text="Ex: Brazzaville ↔ Kinshasa",
    )
    board_view = models.CharField(
        max_length=20,
        choices=BOARD_VIEW_CHOICES,
        default="departure",
        verbose_name="Vue tableau",
    )
    service_mode = models.CharField(
        max_length=20,
        choices=SERVICE_MODE_CHOICES,
        default="mixte",
        verbose_name="Type de service",
    )
    departure_port = models.CharField(max_length=120, verbose_name="Port de départ")
    arrival_port = models.CharField(max_length=120, verbose_name="Port d'arrivée")
    scheduled_departure = models.DateTimeField(
        null=True, blank=True, verbose_name="Départ prévu"
    )
    estimated_departure = models.DateTimeField(
        null=True, blank=True, verbose_name="Départ estimé"
    )
    actual_departure = models.DateTimeField(
        null=True, blank=True, verbose_name="Départ réel"
    )
    scheduled_arrival = models.DateTimeField(
        null=True, blank=True, verbose_name="Arrivée prévue"
    )
    estimated_arrival = models.DateTimeField(
        null=True, blank=True, verbose_name="Arrivée estimée"
    )
    actual_arrival = models.DateTimeField(
        null=True, blank=True, verbose_name="Arrivée réelle"
    )
    commercial_status = models.CharField(
        max_length=32,
        choices=COMMERCIAL_STATUS_CHOICES,
        blank=True,
        verbose_name="Statut commercial",
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="programme",
        verbose_name="Statut mouvement",
    )
    cargo_notes = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Notes cargaison / passagers",
    )
    status_note = models.CharField(
        max_length=255,
        blank=True,
        verbose_name="Note opérationnelle",
    )
    operator = models.CharField(
        max_length=160,
        blank=True,
        verbose_name="Opérateur / Compagnie",
    )
    last_reported_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name="Dernier pointage reçu",
    )
    update_channel = models.CharField(
        max_length=20,
        choices=UPDATE_CHANNEL_CHOICES,
        default="ops_desk",
        verbose_name="Canal de mise à jour",
    )
    data_confidence = models.CharField(
        max_length=20,
        choices=DATA_CONFIDENCE_CHOICES,
        default="verifiee",
        verbose_name="Niveau de confiance",
    )
    alert_level = models.CharField(
        max_length=20,
        choices=ALERT_LEVEL_CHOICES,
        default="normal",
        verbose_name="Niveau d'alerte",
    )
    is_active = models.BooleanField(default=True, verbose_name="Affiché")
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        FieldPanel("vessel_name"),
        FieldPanel("route"),
        FieldPanel("board_view"),
        FieldPanel("service_mode"),
        FieldPanel("departure_port"),
        FieldPanel("arrival_port"),
        FieldPanel("scheduled_departure"),
        FieldPanel("estimated_departure"),
        FieldPanel("actual_departure"),
        FieldPanel("scheduled_arrival"),
        FieldPanel("estimated_arrival"),
        FieldPanel("actual_arrival"),
        FieldPanel("commercial_status"),
        FieldPanel("status"),
        FieldPanel("cargo_notes"),
        FieldPanel("status_note"),
        FieldPanel("operator"),
        FieldPanel("last_reported_at"),
        FieldPanel("update_channel"),
        FieldPanel("data_confidence"),
        FieldPanel("alert_level"),
        FieldPanel("is_active"),
    ]

    def __str__(self) -> str:
        return f"{self.vessel_name} — {self.route}"

    class Meta:
        verbose_name = "Suivi bateaux — Rotation"
        verbose_name_plural = "Suivi bateaux — Rotations"
        ordering = ["-estimated_departure"]


@register_snippet
class Partner(models.Model):
    """Partenaire institutionnel ou technique du PABPS."""

    CATEGORY_CHOICES = [
        ("institution", "Institution"),
        ("financier", "Partenaire financier"),
        ("technique", "Partenaire technique"),
        ("commercial", "Partenaire commercial"),
    ]

    name = models.CharField(max_length=200, verbose_name="Nom du partenaire")
    logo = models.ForeignKey(
        "wagtailimages.Image",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Logo",
    )
    website_url = models.URLField(blank=True, verbose_name="Site web")
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default="institution",
        verbose_name="Catégorie",
    )
    order = models.PositiveSmallIntegerField(default=0, verbose_name="Ordre d'affichage")
    is_active = models.BooleanField(default=True, verbose_name="Affiché")

    panels = [
        FieldPanel("name"),
        FieldPanel("logo"),
        FieldPanel("website_url"),
        FieldPanel("category"),
        FieldPanel("order"),
        FieldPanel("is_active"),
    ]

    def __str__(self) -> str:
        return self.name

    @staticmethod
    def _invalidate_partners_cache() -> None:
        # Compat avec ancienne clé et nouvelle clé versionnée.
        cache.delete_many(["api:partners", "api:partners:v2"])

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self._invalidate_partners_cache()

    def delete(self, *args, **kwargs):
        super().delete(*args, **kwargs)
        self._invalidate_partners_cache()

    class Meta:
        verbose_name = "Partenaire"
        verbose_name_plural = "Partenaires"
        ordering = ["order", "name"]


class PortalAccessProfile(models.Model):
    """Profil d'accès métier au Portail Pro (Armateur, Chargeur, Passager)."""

    ROLE_CHOICES = [
        ("admin", "Administrateur"),
        ("armateur", "Armateur"),
        ("chargeur", "Chargeur"),
        ("passager", "Passager"),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="portal_profile",
    )
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="passager",
        verbose_name="Rôle métier",
    )
    organization = models.CharField(
        max_length=160,
        blank=True,
        verbose_name="Organisation",
    )
    is_active = models.BooleanField(default=True, verbose_name="Accès actif")
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def allowed_spaces(self) -> list[str]:
        if self.role == "admin":
            return ["armateur", "chargeur", "passager"]
        return [self.role]

    def __str__(self) -> str:
        return f"{self.user.username} — {self.get_role_display()}"

    class Meta:
        verbose_name = "Portail Pro — Profil d'accès"
        verbose_name_plural = "Portail Pro — Profils d'accès"
