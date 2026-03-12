# =============================================================================
# PABPS — Serializers DRF
# Sérialisation des modèles Wagtail pour l'API headless
# =============================================================================

import json
from datetime import date, datetime
from typing import Any

from rest_framework import serializers
from django.utils import timezone
from wagtail.images.models import Image

from apps.core.models import (
    HydrologyBulletin,
    NavigationDataWidget,
    NavigationQuickLink,
    Partner,
    PassengerCarrier,
    PortalAccessProfile,
    VesselMovement,
)
from apps.eservices.models import (
    ServiceAttachment,
    ServiceRequest,
    ServiceStatusEvent,
    ServiceType,
)
from apps.pages.models import HomePage, NewsPage, PortSiteIndexPage, PortSitePage, TenderPage


# =============================================================================
# Helpers de sérialisation
# =============================================================================

def get_image_rendition_url(image, spec: str, request=None) -> str | None:
    """Retourne l'URL absolue d'un rendu d'image Wagtail."""
    if not image:
        return None
    try:
        rendition = image.get_rendition(spec)
        url = rendition.url
        # Convertir en URL absolue pour que Next.js puisse l'optimiser
        if request and url.startswith("/"):
            return request.build_absolute_uri(url)
        return url
    except Exception:
        return None


def serialize_image(image, specs: dict | None = None, request=None) -> dict | None:
    """Sérialise une image Wagtail avec plusieurs rendus (URLs absolues)."""
    if not image:
        return None
    default_specs = {
        "thumbnail": "fill-400x300|jpegquality-80",
        "medium": "fill-800x600|jpegquality-85",
        "large": "original",
    }
    used_specs = specs or default_specs
    return {
        "id": image.id,
        "title": image.title,
        "alt": image.title,
        "width": image.width,
        "height": image.height,
        **{k: get_image_rendition_url(image, v, request) for k, v in used_specs.items()},
    }


def serialize_document(doc) -> dict | None:
    """Sérialise un document Wagtail."""
    if not doc:
        return None
    return {
        "id": doc.id,
        "title": doc.title,
        "url": doc.url,
        "filename": doc.filename,
    }


def serialize_streamfield(stream_value) -> list:
    """Sérialise un StreamField en liste de blocs JSON."""
    if not stream_value:
        return []
    result = []
    for block in stream_value:
        block_data = {"type": block.block_type, "id": str(block.id)}
        value = block.value

        if block.block_type == "paragraph":
            block_data["value"] = str(value)

        elif block.block_type == "image":
            block_data["value"] = {
                "image": serialize_image(value.get("image")),
                "caption": value.get("caption", ""),
                "alt": value.get("alt", ""),
            }

        elif block.block_type == "highlight":
            block_data["value"] = {
                "style": value.get("style", "info"),
                "title": value.get("title", ""),
                "content": str(value.get("content", "")),
            }

        elif block.block_type == "cta":
            page = value.get("page")
            block_data["value"] = {
                "text": value.get("text", ""),
                "url": value.get("url", "") or (page.url if page else ""),
                "style": value.get("style", "primary"),
            }

        elif block.block_type == "key_figures":
            block_data["value"] = [
                {
                    "value": item.get("value", ""),
                    "unit": item.get("unit", ""),
                    "label": item.get("label", ""),
                    "icon": item.get("icon", ""),
                }
                for item in (value or [])
            ]

        elif block.block_type == "document":
            block_data["value"] = serialize_document(value)

        elif block.block_type == "table":
            # TableBlock retourne un dict avec data, first_row_is_table_header, etc.
            block_data["value"] = value if isinstance(value, dict) else {}

        elif block.block_type == "raw_html":
            block_data["value"] = str(value)

        elif block.block_type == "tariff_table":
            block_data["value"] = {
                "title": value.get("title", ""),
                "description": str(value.get("description", "")),
                "table": value.get("table", {}),
                "notes": str(value.get("notes", "")),
            }

        elif block.block_type == "person":
            block_data["value"] = {
                "name": value.get("name", ""),
                "title": value.get("title", ""),
                "photo": serialize_image(value.get("photo")),
                "bio": str(value.get("bio", "")),
                "email": value.get("email", ""),
            }

        elif block.block_type == "department":
            block_data["value"] = {
                "name": value.get("name", ""),
                "director": value.get("director", ""),
                "description": str(value.get("description", "")),
                "sub_units": list(value.get("sub_units", [])),
            }

        elif block.block_type == "feature":
            block_data["value"] = {
                "icon": value.get("icon", ""),
                "title": value.get("title", ""),
                "description": value.get("description", ""),
            }

        elif block.block_type == "faq":
            block_data["value"] = {
                "question": value.get("question", ""),
                "answer": str(value.get("answer", "")),
            }

        elif block.block_type == "figure":
            block_data["value"] = {
                "value": value.get("value", ""),
                "unit": value.get("unit", ""),
                "label": value.get("label", ""),
                "icon": value.get("icon", ""),
            }

        elif block.block_type == "project":
            page = value.get("link_page")
            block_data["value"] = {
                "title": value.get("title", ""),
                "summary": value.get("summary", ""),
                "timeline": value.get("timeline", ""),
                "image": serialize_image(value.get("image")),
                "eco_note": value.get("eco_note", ""),
                "status": value.get("status", "en_cours"),
                "url": value.get("link_url", "") or (page.url if page else ""),
            }

        else:
            # Fallback générique
            try:
                block_data["value"] = str(value)
            except Exception:
                block_data["value"] = None

        result.append(block_data)
    return result


def serialize_temporal_value(value: date | datetime | None) -> str | None:
    """Normalise les dates/datetimes en ISO 8601 pour les champs JSON calculés."""
    if value is None:
        return None
    return value.isoformat()


# =============================================================================
# Serializer SEO/metadata commun
# =============================================================================
class SEOSerializer(serializers.Serializer):
    """Champs SEO extraits d'une Page Wagtail."""
    seo_title = serializers.CharField(source="seo_title")
    search_description = serializers.CharField(source="search_description")
    slug = serializers.SlugField()
    url = serializers.SerializerMethodField()

    def get_url(self, obj) -> str:
        return obj.full_url or obj.url or ""


# =============================================================================
# Serializer Page de base
# =============================================================================
class BasePageSerializer(serializers.Serializer):
    """Champs communs à toutes les pages Wagtail."""

    id = serializers.IntegerField()
    title = serializers.CharField()
    slug = serializers.SlugField()
    url = serializers.SerializerMethodField()
    seo_title = serializers.CharField()
    search_description = serializers.CharField()
    first_published_at = serializers.DateTimeField()
    last_published_at = serializers.DateTimeField()

    def get_url(self, obj) -> str:
        return obj.full_url or ""


# =============================================================================
# Serializer des pages d'index
# =============================================================================
class IndexPageSerializer(BasePageSerializer):
    intro = serializers.CharField(allow_blank=True)
    cover_image = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()
    stats_summary = serializers.SerializerMethodField()

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(getattr(obj, "cover_image", None), request=self.context.get("request"))

    def get_body(self, obj) -> list:
        return serialize_streamfield(getattr(obj, "body", None))

    def get_stats_summary(self, obj) -> dict | None:
        if not isinstance(obj, PortSiteIndexPage):
            return None

        ports_qs = PortSitePage.objects.live()
        port_updated_at = ports_qs.order_by("-last_published_at").values_list("last_published_at", flat=True).first()
        home_page = HomePage.objects.live().first()
        project_blocks = [block for block in (home_page.projects or []) if block.block_type == "project"] if home_page else []
        active_projects = sum(1 for block in project_blocks if block.value.get("status") == "en_cours")

        computed_stats = [
            {
                "key": "total_ports",
                "label": "Nombre de ports",
                "value": str(ports_qs.count()),
                "unit": "",
                "source_type": "computed",
                "reference_date": None,
                "updated_at": serialize_temporal_value(port_updated_at),
                "source_note": "Calculé depuis les sites portuaires publiés.",
            },
            {
                "key": "brazzaville_sites",
                "label": "Sites à Brazzaville",
                "value": str(ports_qs.filter(location__iexact="Brazzaville").count()),
                "unit": "",
                "source_type": "computed",
                "reference_date": None,
                "updated_at": serialize_temporal_value(port_updated_at),
                "source_note": "Calculé depuis le champ de localisation des sites publiés.",
            },
            {
                "key": "secondary_ports",
                "label": "Ports secondaires",
                "value": str(ports_qs.filter(port_type="secondaire").count()),
                "unit": "",
                "source_type": "computed",
                "reference_date": None,
                "updated_at": serialize_temporal_value(port_updated_at),
                "source_note": "Calculé depuis le type de port publié.",
            },
        ]

        if active_projects > 0:
            computed_stats.append(
                {
                    "key": "active_projects",
                    "label": "Projets en cours",
                    "value": str(active_projects),
                    "unit": "",
                    "source_type": "computed",
                    "reference_date": None,
                    "updated_at": serialize_temporal_value(home_page.last_published_at if home_page else None),
                    "source_note": "Calculé depuis les projets structurants publiés sur l'accueil.",
                }
            )

        manual_stat_items = list(obj.manual_stats.filter(is_active=True).order_by("sort_order"))
        manual_stats = [
            {
                "key": item.stat_key,
                "label": item.label,
                "value": item.value,
                "unit": item.unit,
                "source_type": "manual",
                "reference_date": serialize_temporal_value(item.reference_date),
                "updated_at": serialize_temporal_value(item.updated_at),
                "source_note": item.source_note,
            }
            for item in manual_stat_items
        ]

        manual_by_key = {item["key"]: item for item in manual_stats if item["key"] != "custom"}
        resolved_keys: set[str] = set()
        display_stats = []

        for item in computed_stats:
            if item["value"] not in (None, ""):
                display_stats.append(item)
                resolved_keys.add(item["key"])
                continue
            fallback = manual_by_key.get(item["key"])
            if fallback:
                display_stats.append(fallback)
                resolved_keys.add(item["key"])

        for item in manual_stats:
            key = item["key"]
            if key == "custom" or key not in resolved_keys:
                display_stats.append(item)
                resolved_keys.add(key)

        updated_at_candidates = [port_updated_at]
        if active_projects > 0 and home_page and home_page.last_published_at:
            updated_at_candidates.append(home_page.last_published_at)
        updated_at_candidates.extend(item.updated_at for item in manual_stat_items if item.updated_at)
        updated_at_candidates = [item for item in updated_at_candidates if item]
        reference_candidates = [item.reference_date for item in manual_stat_items if item.reference_date]
        updated_at = max(updated_at_candidates) if updated_at_candidates else None
        if updated_at is None and reference_candidates:
            updated_at = max(reference_candidates)

        return {
            "computed_stats": computed_stats,
            "manual_stats": manual_stats,
            "display_stats": display_stats,
            "updated_at": serialize_temporal_value(updated_at),
        }


# =============================================================================
# SiteSettings serializer
# =============================================================================
class SiteSettingsSerializer(serializers.Serializer):
    site_name = serializers.CharField()
    site_tagline = serializers.CharField()
    contact_email = serializers.EmailField()
    contact_phone = serializers.CharField()
    contact_whatsapp = serializers.CharField()
    contact_page_url = serializers.SerializerMethodField()
    contact_address = serializers.CharField()
    contact_po_box = serializers.CharField()
    social_facebook = serializers.URLField(allow_blank=True)
    social_linkedin = serializers.URLField(allow_blank=True)
    social_twitter = serializers.URLField(allow_blank=True)
    social_youtube = serializers.URLField(allow_blank=True)
    footer_legal_text = serializers.CharField()
    footer_cta_title = serializers.CharField()
    footer_cta_text = serializers.CharField()
    footer_cta_button_label = serializers.CharField()
    header_search_enabled = serializers.BooleanField()
    header_search_button_label = serializers.CharField()
    header_search_placeholder = serializers.CharField()
    header_search_submit_label = serializers.CharField()
    header_language_label = serializers.CharField()
    header_language_url = serializers.CharField()
    eco_badge_text = serializers.CharField()
    eco_commitment_text = serializers.CharField()
    logo = serializers.SerializerMethodField()
    eco_badge_logo = serializers.SerializerMethodField()

    def get_contact_page_url(self, obj) -> str:
        page = getattr(obj, "contact_page", None)
        if not page:
            return ""
        return page.full_url or page.url or ""

    def get_logo(self, obj) -> dict | None:
        return serialize_image(obj.logo, {"url": "original", "thumbnail": "fill-200x60"}, request=self.context.get("request"))

    def get_eco_badge_logo(self, obj) -> dict | None:
        return serialize_image(
            obj.eco_badge_logo,
            {"url": "original", "thumbnail": "fill-220x80|jpegquality-90"},
            request=self.context.get("request"),
        )


# =============================================================================
# Navigation serializer
# =============================================================================
class NavigationLinkActionSerializer(serializers.Serializer):
    label = serializers.CharField()
    url = serializers.CharField()


class NavigationQuickLinkSerializer(serializers.Serializer):
    title = serializers.CharField()
    description = serializers.CharField(allow_blank=True)
    icon = serializers.CharField(allow_blank=True)
    is_highlighted = serializers.BooleanField()
    url = serializers.SerializerMethodField()

    def get_url(self, obj: NavigationQuickLink) -> str:
        return obj.get_url()


class NavigationDataWidgetSerializer(serializers.Serializer):
    widget_type = serializers.CharField()
    title = serializers.CharField()
    value = serializers.SerializerMethodField()
    unit = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    source_key = serializers.CharField(allow_blank=True)
    url = serializers.SerializerMethodField()

    def _resolve_widget(self, obj: NavigationDataWidget) -> dict[str, str]:
        cached = getattr(obj, "_resolved_navigation_widget", None)
        if cached is not None:
            return cached

        source_key = obj.source_key or obj.widget_type

        if source_key == "active_vessels":
            value = VesselMovement.objects.filter(is_active=True).exclude(status__in=["arrive", "termine"]).count()
            resolved = {
                "value": str(value),
                "unit": obj.unit or "actifs",
                "status": obj.status or "Live",
            }
            obj._resolved_navigation_widget = resolved
            return resolved

        if source_key == "river_level":
            bulletin = HydrologyBulletin.objects.filter(is_active=True).prefetch_related("station_readings").first()
            station = bulletin.station_readings.first() if bulletin else None
            if station:
                resolved = {
                    "value": str(station.level),
                    "unit": obj.unit or "m",
                    "status": obj.status or station.station,
                }
                obj._resolved_navigation_widget = resolved
                return resolved

        if source_key == "next_departure":
            movement = (
                VesselMovement.objects.filter(is_active=True, board_view="departure")
                .exclude(commercial_status="annule")
                .order_by("estimated_departure", "scheduled_departure", "id")
                .first()
            )
            if movement:
                departure = movement.estimated_departure or movement.scheduled_departure
                value = (
                    timezone.localtime(departure).strftime("%H:%M")
                    if departure
                    else movement.vessel_name
                )
                resolved = {
                    "value": value,
                    "unit": obj.unit or movement.vessel_name,
                    "status": obj.status or "Depart",
                }
                obj._resolved_navigation_widget = resolved
                return resolved

        if source_key == "open_tenders":
            count = TenderPage.objects.live().filter(status="ouvert").count()
            resolved = {
                "value": str(count),
                "unit": obj.unit or "ouverts",
                "status": obj.status or "Marche",
            }
            obj._resolved_navigation_widget = resolved
            return resolved

        if source_key == "latest_notice":
            latest_news = NewsPage.objects.live().order_by("-news_date", "-first_published_at").first()
            if latest_news:
                resolved = {
                    "value": latest_news.title[:42],
                    "unit": obj.unit,
                    "status": obj.status or "Actualite",
                }
                obj._resolved_navigation_widget = resolved
                return resolved

        resolved = {
            "value": obj.value_override or "—",
            "unit": obj.unit,
            "status": obj.status or "",
        }
        obj._resolved_navigation_widget = resolved
        return resolved

    def get_value(self, obj: NavigationDataWidget) -> str:
        return self._resolve_widget(obj)["value"]

    def get_unit(self, obj: NavigationDataWidget) -> str:
        return self._resolve_widget(obj)["unit"]

    def get_status(self, obj: NavigationDataWidget) -> str:
        return self._resolve_widget(obj)["status"]

    def get_url(self, obj: NavigationDataWidget) -> str:
        return obj.get_url()


class NavigationItemSerializer(serializers.Serializer):
    title = serializers.CharField()
    url = serializers.SerializerMethodField()
    open_in_new_tab = serializers.BooleanField()
    is_highlighted = serializers.BooleanField()
    icon = serializers.CharField(allow_blank=True)
    description = serializers.CharField(allow_blank=True)
    audience = serializers.CharField(allow_blank=True)
    layout_type = serializers.CharField()
    summary = serializers.CharField(allow_blank=True)
    cta_primary = serializers.SerializerMethodField()
    cta_secondary = serializers.SerializerMethodField()
    promo_card = serializers.SerializerMethodField()
    quick_links = serializers.SerializerMethodField()
    data_widgets = serializers.SerializerMethodField()
    children = serializers.SerializerMethodField()

    def get_url(self, obj) -> str:
        return obj.get_url()

    def _build_action(self, obj, prefix: str) -> dict[str, str] | None:
        label = getattr(obj, f"{prefix}_label", "")
        url = obj.resolve_optional_url(
            getattr(obj, f"{prefix}_page", None),
            getattr(obj, f"{prefix}_url", ""),
        )
        if not label or not url:
            return None
        return {"label": label, "url": url}

    def get_cta_primary(self, obj) -> dict[str, str] | None:
        return self._build_action(obj, "cta_primary")

    def get_cta_secondary(self, obj) -> dict[str, str] | None:
        return self._build_action(obj, "cta_secondary")

    def get_promo_card(self, obj) -> dict[str, Any] | None:
        if not obj.promo_title and not obj.promo_description and not obj.promo_cta_label:
            return None
        return {
            "title": obj.promo_title,
            "description": obj.promo_description,
            "image": serialize_image(
                obj.promo_image,
                {"thumbnail": "fill-480x320|jpegquality-85", "url": "original"},
                request=self.context.get("request"),
            ),
            "cta": self._build_action(obj, "promo_cta"),
        }

    def get_quick_links(self, obj) -> list:
        links = obj.quick_links.all().order_by("sort_order", "id")
        return NavigationQuickLinkSerializer(links, many=True).data

    def get_data_widgets(self, obj) -> list:
        widgets = obj.data_widgets.all().order_by("sort_order", "id")
        return NavigationDataWidgetSerializer(widgets, many=True).data

    def get_children(self, obj) -> list:
        children = obj.children.all().order_by("sort_order", "id")
        return NavigationItemSerializer(children, many=True, context=self.context).data


class NavigationMenuSerializer(serializers.Serializer):
    slug = serializers.SlugField()
    title = serializers.CharField()
    items = serializers.SerializerMethodField()

    def get_items(self, obj) -> list:
        top_level = obj.items.filter(parent__isnull=True).order_by("sort_order", "id")
        return NavigationItemSerializer(top_level, many=True).data


# =============================================================================
# HomePage serializer
# =============================================================================
class HomePageSerializer(BasePageSerializer):
    hero_title = serializers.CharField()
    hero_subtitle = serializers.CharField()
    hero_image = serializers.SerializerMethodField()
    hero_cta_primary_text = serializers.CharField()
    hero_cta_primary_url = serializers.SerializerMethodField()
    hero_cta_secondary_text = serializers.CharField()
    hero_cta_secondary_url = serializers.SerializerMethodField()
    key_figures = serializers.SerializerMethodField()
    projects = serializers.SerializerMethodField()
    intro_title = serializers.CharField()
    intro_text = serializers.CharField()
    impact_title = serializers.CharField()
    impact_text = serializers.CharField()
    impact_cta_text = serializers.CharField()
    impact_cta_url = serializers.SerializerMethodField()
    manifesto_title = serializers.CharField()
    manifesto_body = serializers.CharField()
    manifesto_image = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()

    def get_hero_image(self, obj) -> dict | None:
        return serialize_image(
            obj.hero_image,
            {
                "desktop": "fill-1920x800|jpegquality-85",
                "tablet": "fill-1024x500|jpegquality-80",
                "mobile": "fill-768x400|jpegquality-75",
            },
            request=self.context.get("request"),
        )

    def get_hero_cta_primary_url(self, obj) -> str:
        if obj.hero_cta_primary_page:
            return obj.hero_cta_primary_page.url
        return ""

    def get_hero_cta_secondary_url(self, obj) -> str:
        if obj.hero_cta_secondary_page:
            return obj.hero_cta_secondary_page.url
        return ""

    def get_impact_cta_url(self, obj) -> str:
        if obj.impact_cta_page:
            return obj.impact_cta_page.url
        return obj.impact_cta_url or ""

    def get_key_figures(self, obj) -> list:
        return serialize_streamfield(obj.key_figures)

    def get_projects(self, obj) -> list:
        return serialize_streamfield(obj.projects)

    def get_manifesto_image(self, obj) -> dict | None:
        return serialize_image(
            obj.manifesto_image,
            {
                "desktop": "fill-1600x900|jpegquality-85",
                "tablet": "fill-1024x640|jpegquality-82",
                "mobile": "fill-768x500|jpegquality-80",
            },
            request=self.context.get("request"),
        )

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# StandardPage serializer
# =============================================================================
class StandardPageSerializer(BasePageSerializer):
    intro = serializers.CharField()
    cover_image = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(obj.cover_image, request=self.context.get("request"))

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# GovernancePage serializer
# =============================================================================
class GovernancePageSerializer(BasePageSerializer):
    intro = serializers.CharField()
    cover_image = serializers.SerializerMethodField()
    governance_members = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(obj.cover_image, request=self.context.get("request"))

    def get_governance_members(self, obj) -> list:
        return serialize_streamfield(obj.governance_members)

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# OrganisationPage serializer
# =============================================================================
class OrganisationPageSerializer(BasePageSerializer):
    intro = serializers.CharField()
    organisation_chart_description = serializers.CharField()
    departments = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()

    def get_departments(self, obj) -> list:
        return serialize_streamfield(obj.departments)

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# PortSitePage serializer
# =============================================================================
class PortSitePageSerializer(BasePageSerializer):
    port_type = serializers.CharField()
    location = serializers.CharField()
    region = serializers.CharField()
    coordinates_lat = serializers.FloatField(allow_null=True)
    coordinates_lng = serializers.FloatField(allow_null=True)
    intro = serializers.CharField()
    cover_image = serializers.SerializerMethodField()
    services_offered = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()
    contact_name = serializers.CharField()
    contact_phone = serializers.CharField()
    contact_email = serializers.CharField()

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(obj.cover_image, request=self.context.get("request"))

    def get_services_offered(self, obj) -> list:
        return serialize_streamfield(obj.services_offered)

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


class PortSiteListSerializer(BasePageSerializer):
    """Serializer allégé pour la liste des sites portuaires."""
    port_type = serializers.CharField()
    location = serializers.CharField()
    region = serializers.CharField()
    coordinates_lat = serializers.FloatField(allow_null=True)
    coordinates_lng = serializers.FloatField(allow_null=True)
    cover_image = serializers.SerializerMethodField()
    intro_excerpt = serializers.SerializerMethodField()

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(obj.cover_image, {"thumbnail": "fill-600x400|jpegquality-80"}, request=self.context.get("request"))

    def get_intro_excerpt(self, obj) -> str:
        from django.utils.html import strip_tags
        text = strip_tags(obj.intro)
        return text[:200] + "..." if len(text) > 200 else text


class PassengerCarrierSerializer(serializers.Serializer):
    """Compagnie agréée de transport passagers."""

    id = serializers.IntegerField()
    name = serializers.CharField()
    service_type = serializers.CharField()
    route = serializers.CharField()
    license_reference = serializers.CharField()
    contact_phone = serializers.CharField()
    contact_email = serializers.EmailField(allow_blank=True)
    emergency_phone = serializers.CharField(allow_blank=True)
    operating_days = serializers.CharField(allow_blank=True)
    service_area = serializers.CharField(allow_blank=True)
    validity_start = serializers.DateField(allow_null=True)
    validity_end = serializers.DateField(allow_null=True)
    last_verified_at = serializers.DateTimeField(allow_null=True)
    update_channel = serializers.CharField()
    update_channel_label = serializers.SerializerMethodField()
    data_confidence = serializers.CharField()
    data_confidence_label = serializers.SerializerMethodField()
    validity_status = serializers.SerializerMethodField()
    freshness_status = serializers.SerializerMethodField()
    safety_note = serializers.CharField()
    updated_at = serializers.DateTimeField()

    def get_update_channel_label(self, obj: PassengerCarrier) -> str:
        return obj.get_update_channel_display()

    def get_data_confidence_label(self, obj: PassengerCarrier) -> str:
        return obj.get_data_confidence_display()

    def get_validity_status(self, obj: PassengerCarrier) -> str:
        today = timezone.localdate()
        if obj.validity_end and obj.validity_end < today:
            return "expire"
        if obj.validity_start and obj.validity_start > today:
            return "a_venir"
        if obj.validity_end and (obj.validity_end - today).days <= 30:
            return "a_renouveler"
        return "valide"

    def get_freshness_status(self, obj: PassengerCarrier) -> str:
        reference = obj.last_verified_at or obj.updated_at
        if not reference:
            return "stale"
        delta = timezone.now() - reference
        if delta.days <= 7:
            return "fresh"
        if delta.days <= 30:
            return "watch"
        return "stale"


class PortalAuthLoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(trim_whitespace=False, write_only=True)


class PortalUserSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    email = serializers.EmailField(allow_blank=True)
    is_staff = serializers.BooleanField()
    is_superuser = serializers.BooleanField()
    role = serializers.SerializerMethodField()
    role_label = serializers.SerializerMethodField()
    organization = serializers.SerializerMethodField()
    allowed_spaces = serializers.SerializerMethodField()

    def _get_profile(self, obj) -> PortalAccessProfile:
        profile, _ = PortalAccessProfile.objects.get_or_create(user=obj)
        return profile

    def get_role(self, obj) -> str:
        return self._get_profile(obj).role

    def get_role_label(self, obj) -> str:
        return self._get_profile(obj).get_role_display()

    def get_organization(self, obj) -> str:
        return self._get_profile(obj).organization

    def get_allowed_spaces(self, obj) -> list[str]:
        return self._get_profile(obj).allowed_spaces


SERVICE_PAYLOAD_REQUIRED_FIELDS: dict[str, list[str]] = {
    "reservation_traversee": ["departure_port", "arrival_port", "travel_date", "passengers_count"],
    "rdv_en_ligne": ["subject", "preferred_date", "preferred_time_slot"],
    "badge_acces_port": ["badge_type", "purpose", "visit_date"],
    "demande_generale": ["subject", "message"],
    "demande_accostage": ["vessel_name", "eta", "berth_requested"],
    "manifeste_electronique": ["vessel_name", "manifest_reference", "cargo_type"],
    "declaration_marchandise": ["declaration_reference", "cargo_description", "tonnage"],
    "suivi_sortie_marchandise": ["dossier_reference", "destination", "pickup_date"],
}


def validate_service_payload(service_code: str, payload: dict[str, Any]) -> None:
    required_fields = SERVICE_PAYLOAD_REQUIRED_FIELDS.get(service_code, [])
    missing = [field for field in required_fields if not str(payload.get(field, "")).strip()]
    if missing:
        raise serializers.ValidationError(
            {"payload": f"Champs requis manquants: {', '.join(missing)}."}
        )

    # Contrôles minimaux par service
    if service_code == "demande_generale" and len(str(payload.get("message", "")).strip()) < 20:
        raise serializers.ValidationError(
            {"payload": "Le message doit contenir au moins 20 caractères."}
        )
    if service_code == "reservation_traversee":
        try:
            passengers = int(payload.get("passengers_count", 0))
        except (TypeError, ValueError):
            passengers = 0
        if passengers <= 0:
            raise serializers.ValidationError(
                {"payload": "Le nombre de passagers doit être supérieur à 0."}
            )
    if service_code == "declaration_marchandise":
        try:
            tonnage = float(payload.get("tonnage", 0))
        except (TypeError, ValueError):
            tonnage = 0
        if tonnage <= 0:
            raise serializers.ValidationError({"payload": "Le tonnage doit être supérieur à 0."})


class ServiceTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceType
        fields = [
            "id",
            "code",
            "title",
            "description",
            "access_mode",
            "allowed_roles",
            "sla_hours",
            "required_documents",
            "is_active",
        ]


class ServiceStatusEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceStatusEvent
        fields = ["from_status", "to_status", "comment", "is_public", "changed_at"]


class ServiceAttachmentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = ServiceAttachment
        fields = [
            "id",
            "original_name",
            "content_type",
            "size",
            "file_url",
            "uploaded_at",
        ]

    def get_file_url(self, obj) -> str:
        if not obj.file:
            return ""
        request = self.context.get("request")
        try:
            url = obj.file.url
        except Exception:
            return ""
        if request and url.startswith("/"):
            return request.build_absolute_uri(url)
        return url


class ServiceRequestListSerializer(serializers.ModelSerializer):
    service_code = serializers.CharField(source="service_type.code", read_only=True)
    service_title = serializers.CharField(source="service_type.title", read_only=True)

    class Meta:
        model = ServiceRequest
        fields = [
            "id",
            "reference",
            "tracking_code",
            "service_code",
            "service_title",
            "status",
            "source_channel",
            "requester_full_name",
            "requester_email",
            "submitted_at",
            "due_at",
            "updated_at",
        ]


class ServiceRequestDetailSerializer(ServiceRequestListSerializer):
    payload = serializers.JSONField()
    attachments = ServiceAttachmentSerializer(many=True, read_only=True)
    status_events = serializers.SerializerMethodField()

    class Meta(ServiceRequestListSerializer.Meta):
        fields = ServiceRequestListSerializer.Meta.fields + [
            "payload",
            "attachments",
            "status_events",
        ]

    def get_status_events(self, obj) -> list[dict[str, Any]]:
        events = obj.status_events.all()
        if not self.context.get("include_private_events", False):
            events = events.filter(is_public=True)
        return ServiceStatusEventSerializer(events, many=True).data


class ServiceRequestCreateSerializer(serializers.Serializer):
    service_code = serializers.SlugField()
    requester_full_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    requester_email = serializers.EmailField(required=False, allow_blank=True)
    requester_phone = serializers.CharField(max_length=50, required=False, allow_blank=True)
    requester_organization = serializers.CharField(max_length=200, required=False, allow_blank=True)
    payload = serializers.JSONField(required=False)
    consent_given = serializers.BooleanField()

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        request = self.context["request"]
        user = request.user
        service = ServiceType.objects.filter(code=attrs["service_code"], is_active=True).first()
        if not service:
            raise serializers.ValidationError({"service_code": "Service indisponible."})

        user_role = None
        if user and user.is_authenticated:
            profile, _ = PortalAccessProfile.objects.get_or_create(user=user)
            user_role = profile.role if profile.is_active else None

        if service.access_mode == "pro" and not (user and user.is_authenticated):
            raise serializers.ValidationError(
                {"detail": "Ce service nécessite une authentification Portail Pro."}
            )
        if service.access_mode in {"pro", "mixte"} and service.allowed_roles:
            if not user_role or (user_role != "admin" and user_role not in service.allowed_roles):
                raise serializers.ValidationError(
                    {"detail": "Votre rôle métier ne permet pas cette demande."}
                )

        if not attrs.get("consent_given", False):
            raise serializers.ValidationError(
                {"consent_given": "Le consentement est obligatoire."}
            )

        if user and user.is_authenticated:
            if not attrs.get("requester_full_name"):
                full_name = f"{user.first_name} {user.last_name}".strip()
                attrs["requester_full_name"] = full_name or user.username
            if not attrs.get("requester_email"):
                attrs["requester_email"] = user.email or ""
            if not attrs.get("requester_email"):
                raise serializers.ValidationError(
                    {"requester_email": "Email requis pour le suivi de dossier."}
                )
        else:
            for field in ("requester_full_name", "requester_email"):
                if not str(attrs.get(field, "")).strip():
                    raise serializers.ValidationError({field: "Ce champ est obligatoire."})

        payload = attrs.get("payload", {}) or {}
        if not isinstance(payload, dict):
            raise serializers.ValidationError({"payload": "Format JSON invalide."})
        validate_service_payload(service.code, payload)

        attrs["service_type"] = service
        attrs["payload"] = payload
        attrs["user_role"] = user_role
        return attrs

    def create(self, validated_data: dict[str, Any]) -> ServiceRequest:
        request = self.context["request"]
        user = request.user if request.user.is_authenticated else None
        service = validated_data["service_type"]

        instance = ServiceRequest.objects.create(
            service_type=service,
            requester_user=user,
            requester_full_name=validated_data.get("requester_full_name", "").strip(),
            requester_email=validated_data.get("requester_email", "").strip(),
            requester_phone=validated_data.get("requester_phone", "").strip(),
            requester_organization=validated_data.get("requester_organization", "").strip(),
            source_channel="pro" if user else "public",
            consent_given=validated_data["consent_given"],
            payload=validated_data.get("payload", {}),
        )
        ServiceStatusEvent.objects.create(
            service_request=instance,
            from_status="",
            to_status="soumise",
            comment="Demande soumise.",
            changed_by=user,
            is_public=True,
        )
        return instance


class ServiceRequestTransitionSerializer(serializers.Serializer):
    to_status = serializers.ChoiceField(choices=[choice[0] for choice in ServiceRequest.STATUS_CHOICES])
    comment = serializers.CharField(required=False, allow_blank=True)
    is_public = serializers.BooleanField(default=True)


class ServiceAttachmentUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    tracking_code = serializers.CharField(required=False, allow_blank=True, max_length=20)
    contact = serializers.CharField(required=False, allow_blank=True, max_length=200)

    def validate_file(self, value):
        max_size = 10 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("Fichier trop volumineux (max 10 Mo).")
        return value


# =============================================================================
# ServicePage serializer
# =============================================================================
class ServicePageSerializer(BasePageSerializer):
    category = serializers.CharField()
    intro = serializers.CharField()
    cover_image = serializers.SerializerMethodField()
    features = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()
    tariff_slug = serializers.SerializerMethodField()

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(obj.cover_image, request=self.context.get("request"))

    def get_features(self, obj) -> list:
        return serialize_streamfield(obj.features)

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)

    def get_tariff_slug(self, obj) -> str | None:
        if obj.tariff_page:
            return obj.tariff_page.slug
        return None


# =============================================================================
# TariffPage serializer
# =============================================================================
class TariffPageSerializer(BasePageSerializer):
    effective_date = serializers.DateField()
    intro = serializers.CharField()
    tariff_tables = serializers.SerializerMethodField()
    pdf_document = serializers.SerializerMethodField()
    body = serializers.SerializerMethodField()

    def get_tariff_tables(self, obj) -> list:
        return serialize_streamfield(obj.tariff_tables)

    def get_pdf_document(self, obj) -> dict | None:
        return serialize_document(obj.pdf_document)

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# OfficialTextPage serializer
# =============================================================================
class OfficialTextListSerializer(BasePageSerializer):
    reference_number = serializers.CharField()
    text_type = serializers.CharField()
    publication_date = serializers.DateField()
    issuing_authority = serializers.CharField()
    intro_excerpt = serializers.SerializerMethodField()
    is_in_force = serializers.BooleanField()
    has_document = serializers.SerializerMethodField()

    def get_intro_excerpt(self, obj) -> str:
        from django.utils.html import strip_tags
        text = strip_tags(obj.intro)
        return text[:200] + "..." if len(text) > 200 else text

    def get_has_document(self, obj) -> bool:
        return obj.document is not None


class OfficialTextDetailSerializer(OfficialTextListSerializer):
    intro = serializers.CharField()
    body = serializers.SerializerMethodField()
    document = serializers.SerializerMethodField()

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)

    def get_document(self, obj) -> dict | None:
        return serialize_document(obj.document)


# =============================================================================
# PublicationPage serializer
# =============================================================================
class PublicationListSerializer(BasePageSerializer):
    pub_type = serializers.CharField()
    publication_date = serializers.DateField()
    issuing_direction = serializers.CharField()
    intro_excerpt = serializers.SerializerMethodField()
    cover_image = serializers.SerializerMethodField()
    has_document = serializers.SerializerMethodField()
    is_featured = serializers.BooleanField()
    tags = serializers.SerializerMethodField()

    def get_intro_excerpt(self, obj) -> str:
        from django.utils.html import strip_tags
        text = strip_tags(obj.intro)
        return text[:200] + "..." if len(text) > 200 else text

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(obj.cover_image, {"thumbnail": "fill-400x280|jpegquality-80"}, request=self.context.get("request"))

    def get_has_document(self, obj) -> bool:
        return obj.document is not None

    def get_tags(self, obj) -> list[str]:
        return list(obj.tags.names())


class PublicationDetailSerializer(PublicationListSerializer):
    intro = serializers.CharField()
    body = serializers.SerializerMethodField()
    document = serializers.SerializerMethodField()

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)

    def get_document(self, obj) -> dict | None:
        return serialize_document(obj.document)


# =============================================================================
# NewsPage serializer
# =============================================================================
class NewsCategorySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    slug = serializers.SlugField()
    color = serializers.CharField()


class NewsListSerializer(BasePageSerializer):
    news_date = serializers.DateField()
    category = NewsCategorySerializer()
    author = serializers.CharField()
    intro_excerpt = serializers.SerializerMethodField()
    cover_image = serializers.SerializerMethodField()
    is_featured = serializers.BooleanField()
    tags = serializers.SerializerMethodField()

    def get_intro_excerpt(self, obj) -> str:
        from django.utils.html import strip_tags
        text = strip_tags(obj.intro)
        return text[:250] + "..." if len(text) > 250 else text

    def get_cover_image(self, obj) -> dict | None:
        return serialize_image(
            obj.cover_image,
            {
                "card": "fill-800x500|jpegquality-82",
                "thumbnail": "fill-400x250|jpegquality-80",
            },
            request=self.context.get("request"),
        )

    def get_tags(self, obj) -> list[str]:
        return list(obj.tags.names())


class NewsDetailSerializer(NewsListSerializer):
    intro = serializers.CharField()
    body = serializers.SerializerMethodField()

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# TenderPage serializer
# =============================================================================
class TenderListSerializer(BasePageSerializer):
    reference = serializers.CharField()
    tender_date = serializers.DateField()
    deadline = serializers.DateField()
    status = serializers.CharField()
    category = serializers.CharField()
    estimated_value = serializers.DecimalField(max_digits=15, decimal_places=2, allow_null=True)
    intro_excerpt = serializers.SerializerMethodField()

    def get_intro_excerpt(self, obj) -> str:
        from django.utils.html import strip_tags
        text = strip_tags(obj.intro)
        return text[:200] + "..." if len(text) > 200 else text


class TenderDetailSerializer(TenderListSerializer):
    intro = serializers.CharField()
    body = serializers.SerializerMethodField()
    documents = serializers.SerializerMethodField()

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)

    def get_documents(self, obj) -> list:
        return serialize_streamfield(obj.documents)


# =============================================================================
# DocumentLibrary serializer
# =============================================================================
class DocumentCategorySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    slug = serializers.SlugField()
    icon = serializers.CharField()


class LibraryDocumentSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    description = serializers.CharField()
    reference = serializers.CharField()
    category = DocumentCategorySerializer()
    doc_type = serializers.CharField()
    tags = serializers.CharField()
    publication_date = serializers.DateField()
    issuing_direction = serializers.CharField()
    is_featured = serializers.BooleanField()
    download_count = serializers.IntegerField()
    file_url = serializers.SerializerMethodField()

    def get_file_url(self, obj) -> str | None:
        return obj.file_url


# =============================================================================
# ContactPage serializer
# =============================================================================
class ContactPageSerializer(BasePageSerializer):
    intro = serializers.CharField()
    address = serializers.CharField()
    phone = serializers.CharField()
    fax = serializers.CharField()
    email = serializers.EmailField()
    map_embed_url = serializers.URLField(allow_blank=True)
    office_hours = serializers.CharField()
    body = serializers.SerializerMethodField()

    def get_body(self, obj) -> list:
        return serialize_streamfield(obj.body)


# =============================================================================
# FAQPage serializer
# =============================================================================
class FAQPageSerializer(BasePageSerializer):
    intro = serializers.CharField()
    faqs = serializers.SerializerMethodField()

    def get_faqs(self, obj) -> list:
        return serialize_streamfield(obj.faqs)


# =============================================================================
# Formulaire de contact (entrée)
# =============================================================================
class ContactFormSerializer(serializers.Serializer):
    PORT_CONCERNE_CHOICES = [
        "brazzaville-port-public",
        "brazzaville-beach",
        "brazzaville-yoro",
        "oyo",
        "mossaka",
        "ouesso",
        "impfondo",
        "autre",
    ]

    full_name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=50, required=False, allow_blank=True)
    organization = serializers.CharField(max_length=200, required=False, allow_blank=True)
    subject_type = serializers.ChoiceField(choices=[
        "information", "service", "document", "plainte", "partenariat", "presse", "autre"
    ])
    port_concerne = serializers.ChoiceField(
        choices=PORT_CONCERNE_CHOICES,
        required=False,
        allow_blank=True,
    )
    subject = serializers.CharField(max_length=300)
    message = serializers.CharField(max_length=5000)
    consent_given = serializers.BooleanField()

    def validate_consent_given(self, value: bool) -> bool:
        if not value:
            raise serializers.ValidationError(
                "Vous devez accepter le traitement de vos données personnelles."
            )
        return value

    def validate_message(self, value: str) -> str:
        if len(value.strip()) < 20:
            raise serializers.ValidationError("Le message doit contenir au moins 20 caractères.")
        return value.strip()


class PartnerSerializer(serializers.ModelSerializer):
    """Partenaire institutionnel."""

    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = Partner
        fields = ["id", "name", "logo_url", "website_url", "category"]

    def get_logo_url(self, obj):
        if obj.logo:
            try:
                rendition = obj.logo.get_rendition("max-300x120")
                request = self.context.get("request")
                if request:
                    return request.build_absolute_uri(rendition.url)
                return rendition.url
            except Exception:
                return None
        return None


class VesselMovementSerializer(serializers.ModelSerializer):
    """Rotation de bateaux — Beach Brazzaville."""

    freshness_status = serializers.SerializerMethodField()
    data_confidence_label = serializers.SerializerMethodField()
    update_channel_label = serializers.SerializerMethodField()
    alert_level_label = serializers.SerializerMethodField()
    board_view_label = serializers.SerializerMethodField()
    service_mode_label = serializers.SerializerMethodField()
    commercial_status_label = serializers.SerializerMethodField()
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = VesselMovement
        fields = [
            "id",
            "vessel_name",
            "route",
            "board_view",
            "board_view_label",
            "service_mode",
            "service_mode_label",
            "departure_port",
            "arrival_port",
            "scheduled_departure",
            "estimated_departure",
            "actual_departure",
            "scheduled_arrival",
            "estimated_arrival",
            "actual_arrival",
            "commercial_status",
            "commercial_status_label",
            "status",
            "status_label",
            "cargo_notes",
            "status_note",
            "operator",
            "last_reported_at",
            "update_channel",
            "update_channel_label",
            "data_confidence",
            "data_confidence_label",
            "alert_level",
            "alert_level_label",
            "freshness_status",
            "updated_at",
        ]

    def get_freshness_status(self, obj: VesselMovement) -> str:
        reference = obj.last_reported_at or obj.updated_at
        if not reference:
            return "stale"
        elapsed = timezone.now() - reference
        if elapsed.total_seconds() <= 3600:
            return "fresh"
        if elapsed.total_seconds() <= 10800:
            return "watch"
        return "stale"

    def get_data_confidence_label(self, obj: VesselMovement) -> str:
        return obj.get_data_confidence_display()

    def get_update_channel_label(self, obj: VesselMovement) -> str:
        return obj.get_update_channel_display()

    def get_alert_level_label(self, obj: VesselMovement) -> str:
        return obj.get_alert_level_display()

    def get_board_view_label(self, obj: VesselMovement) -> str:
        return obj.get_board_view_display()

    def get_service_mode_label(self, obj: VesselMovement) -> str:
        return obj.get_service_mode_display()

    def get_commercial_status_label(self, obj: VesselMovement) -> str:
        return obj.get_commercial_status_display() if obj.commercial_status else ""

    def get_status_label(self, obj: VesselMovement) -> str:
        return obj.get_status_display()
