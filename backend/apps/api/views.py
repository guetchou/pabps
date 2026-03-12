# =============================================================================
# PABPS — Vues DRF (API REST headless)
# Endpoints alimentant le frontend Next.js
# =============================================================================

import logging
import hashlib
import json
from urllib import request as urllib_request

from django.contrib.auth import authenticate
from django.core.cache import cache
from django.core.mail import send_mail
from django.conf import settings
from django.db import models
from django.http import Http404
from django.utils import timezone
from rest_framework import status
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle
from rest_framework.views import APIView
from wagtail.models import Page, Site

from apps.core.models import (
    HydrologyBulletin,
    NavigationMenu,
    PassengerCarrier,
    PortalAccessProfile,
    PortCommunityRoleData,
    PortDataDataset,
    SiteBanner,
    SiteSettings,
    VesselMovement,
)
from apps.documents.models import ContactSubmission, DocumentCategory, LibraryDocument
from apps.eservices.models import (
    ServiceAttachment,
    ServiceRequest,
    ServiceStatusEvent,
    ServiceType,
)
from apps.pages.models import (
    ContactPage,
    DocumentIndexPage,
    FAQPage,
    GovernancePage,
    HomePage,
    NewsCategory,
    NewsIndexPage,
    NewsPage,
    OfficialTextIndexPage,
    OfficialTextPage,
    OrganisationPage,
    PortSiteIndexPage,
    PortSitePage,
    PublicationIndexPage,
    PublicationPage,
    ServiceIndexPage,
    ServicePage,
    StandardPage,
    TariffPage,
    TenderIndexPage,
    TenderPage,
)

from .pagination import SmallResultsPagination, StandardResultsPagination
from .permissions import IsArmateurOrAdmin, IsChargeurOrAdmin, IsPassagerOrAdmin
from .serializers import (
    ContactFormSerializer,
    ContactPageSerializer,
    DocumentCategorySerializer,
    FAQPageSerializer,
    GovernancePageSerializer,
    HomePageSerializer,
    IndexPageSerializer,
    LibraryDocumentSerializer,
    NavigationMenuSerializer,
    NewsDetailSerializer,
    NewsListSerializer,
    OfficialTextDetailSerializer,
    OfficialTextListSerializer,
    OrganisationPageSerializer,
    PassengerCarrierSerializer,
    PortalAuthLoginSerializer,
    PortalUserSerializer,
    ServiceAttachmentSerializer,
    ServiceAttachmentUploadSerializer,
    ServiceRequestCreateSerializer,
    ServiceRequestDetailSerializer,
    ServiceRequestListSerializer,
    ServiceRequestTransitionSerializer,
    ServiceTypeSerializer,
    PortSiteListSerializer,
    PortSitePageSerializer,
    PublicationDetailSerializer,
    PublicationListSerializer,
    ServicePageSerializer,
    SiteSettingsSerializer,
    StandardPageSerializer,
    TariffPageSerializer,
    TenderDetailSerializer,
    TenderListSerializer,
)

logger = logging.getLogger(__name__)

CACHE_TTL_SHORT = 60      # 1 minute
CACHE_TTL_MEDIUM = 300    # 5 minutes
CACHE_TTL_LONG = 3600     # 1 heure

INDEX_PAGE_MODELS = {
    "prestations": ServiceIndexPage,
    "sites-portuaires": PortSiteIndexPage,
    "textes-officiels": OfficialTextIndexPage,
    "publications": PublicationIndexPage,
    "actualites": NewsIndexPage,
    "appels-offres": TenderIndexPage,
    "documents": DocumentIndexPage,
}


def get_current_site(request) -> Site:
    """Retourne le site Wagtail courant."""
    return Site.find_for_request(request)


# =============================================================================
# Health check
# =============================================================================
@api_view(["GET"])
@permission_classes([AllowAny])
@throttle_classes([])
def health_check(request):
    """Endpoint de vérification de santé du service."""
    return Response({"status": "ok", "service": "pabps-backend"})


# =============================================================================
# Auth Portail Pro
# =============================================================================
def ensure_portal_profile(user) -> PortalAccessProfile:
    profile, _ = PortalAccessProfile.objects.get_or_create(user=user)
    return profile


class PortalAuthLoginView(APIView):
    """Connexion API token pour les espaces métiers."""

    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]
    authentication_classes = []

    def post(self, request):
        serializer = PortalAuthLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = serializer.validated_data["username"]
        password = serializer.validated_data["password"]
        user = authenticate(request, username=username, password=password)

        if not user or not user.is_active:
            return Response({"detail": "Identifiants invalides."}, status=status.HTTP_401_UNAUTHORIZED)

        ensure_portal_profile(user)
        Token.objects.filter(user=user).delete()
        token = Token.objects.create(user=user)

        return Response(
            {
                "token": token.key,
                "user": PortalUserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class PortalAuthMeView(APIView):
    """Profil connecté + rôle métier."""

    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def get(self, request):
        ensure_portal_profile(request.user)
        return Response(PortalUserSerializer(request.user).data)


class PortalAuthLogoutView(APIView):
    """Déconnexion API token."""

    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({"detail": "Déconnexion effectuée."}, status=status.HTTP_200_OK)


class PortalArmateurWorkspaceView(APIView):
    permission_classes = [IsAuthenticated, IsArmateurOrAdmin]
    authentication_classes = [TokenAuthentication]

    def get(self, request):
        return Response(
            {
                "role": "armateur",
                "title": "Espace armateur",
                "modules": [
                    "Manifestes électroniques",
                    "Demandes d'accostage",
                    "Planification des escales",
                ],
            }
        )


class PortalChargeurWorkspaceView(APIView):
    permission_classes = [IsAuthenticated, IsChargeurOrAdmin]
    authentication_classes = [TokenAuthentication]

    def get(self, request):
        return Response(
            {
                "role": "chargeur",
                "title": "Espace chargeur",
                "modules": [
                    "Déclarations marchandises",
                    "Track & Trace corridor",
                    "Sortie marchandise sécurisée",
                ],
            }
        )


class PortalPassagerWorkspaceView(APIView):
    permission_classes = [IsAuthenticated, IsPassagerOrAdmin]
    authentication_classes = [TokenAuthentication]

    def get(self, request):
        return Response(
            {
                "role": "passager",
                "title": "Espace passager",
                "modules": [
                    "Réservation traversée",
                    "Billetterie électronique",
                    "Alertes sécurité navigation",
                ],
            }
        )


# =============================================================================
# Services en ligne — Demandes opérationnelles
# =============================================================================
def _normalize_phone(phone: str) -> str:
    return "".join(ch for ch in (phone or "") if ch.isdigit())


def _matches_public_tracking(service_request: ServiceRequest, tracking_code: str, contact: str) -> bool:
    if not tracking_code or not contact:
        return False
    if service_request.tracking_code.upper() != tracking_code.strip().upper():
        return False

    contact_value = contact.strip()
    if "@" in contact_value:
        return service_request.requester_email.lower() == contact_value.lower()

    return _normalize_phone(service_request.requester_phone) == _normalize_phone(contact_value)


def _can_access_request(request, service_request: ServiceRequest) -> bool:
    user = request.user
    if user and user.is_authenticated:
        if user.is_staff or user.is_superuser:
            return True
        if service_request.requester_user_id == user.id:
            return True
    return False


def _notify_eservice(recipients: list[str], subject: str, message: str) -> None:
    clean_recipients = [r for r in recipients if r]
    if not clean_recipients:
        return
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=clean_recipients,
            fail_silently=True,
        )
    except Exception as exc:
        logger.warning("Erreur notification e-service: %s", exc)


def _post_notification_webhook(url: str, payload: dict) -> None:
    if not url:
        return
    try:
        req = urllib_request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib_request.urlopen(req, timeout=8) as resp:
            resp.read()
    except Exception as exc:
        logger.warning("Erreur webhook notification (%s): %s", url, exc)


def _notify_whatsapp_sms(service_request: ServiceRequest, event: str, message: str) -> None:
    phone = _normalize_phone(service_request.requester_phone)
    if not phone:
        return

    if getattr(settings, "WHATSAPP_NOTIFICATIONS_ENABLED", False):
        _post_notification_webhook(
            getattr(settings, "WHATSAPP_NOTIFY_URL", ""),
            {
                "channel": "whatsapp",
                "to": phone,
                "reference": service_request.reference,
                "tracking_code": service_request.tracking_code,
                "service": service_request.service_type.code,
                "status": service_request.status,
                "event": event,
                "message": message,
            },
        )

    if getattr(settings, "SMS_NOTIFICATIONS_ENABLED", False):
        _post_notification_webhook(
            getattr(settings, "SMS_NOTIFY_URL", ""),
            {
                "channel": "sms",
                "to": phone,
                "reference": service_request.reference,
                "service": service_request.service_type.code,
                "status": service_request.status,
                "event": event,
                "message": message,
            },
        )


class EServiceCatalogView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        services = ServiceType.objects.filter(is_active=True).order_by("title")
        return Response(ServiceTypeSerializer(services, many=True).data)


class EServiceRequestCreateView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "eservices_public_create"

    def post(self, request):
        serializer = ServiceRequestCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        service_request = serializer.save()

        _notify_eservice(
            recipients=[
                service_request.requester_email,
                getattr(settings, "CONTACT_EMAIL_RECIPIENT", ""),
            ],
            subject=f"[PABPS e-services] Dossier {service_request.reference} créé",
            message=(
                f"Votre demande a été enregistrée.\n\n"
                f"Référence: {service_request.reference}\n"
                f"Code de suivi: {service_request.tracking_code}\n"
                f"Service: {service_request.service_type.title}\n"
                f"Statut: {service_request.get_status_display()}"
            ),
        )
        _notify_whatsapp_sms(
            service_request,
            event="created",
            message=(
                f"PABPS: dossier {service_request.reference} enregistre. "
                f"Code suivi {service_request.tracking_code}."
            ),
        )

        detail = ServiceRequestDetailSerializer(
            service_request,
            context={"request": request, "include_private_events": _can_access_request(request, service_request)},
        )
        return Response(detail.data, status=status.HTTP_201_CREATED)


class EServiceMyRequestsView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def get(self, request):
        qs = (
            ServiceRequest.objects.filter(requester_user=request.user)
            .select_related("service_type")
            .order_by("-submitted_at")
        )
        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = ServiceRequestListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)


class EServiceRequestTrackingView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "eservices_public_track"

    def get(self, request, reference: str):
        tracking_code = request.query_params.get("tracking_code", "")
        contact = request.query_params.get("contact", "")

        if not tracking_code or not contact:
            return Response(
                {"detail": "tracking_code et contact sont obligatoires."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            service_request = ServiceRequest.objects.select_related("service_type").prefetch_related(
                "attachments", "status_events"
            ).get(reference=reference)
        except ServiceRequest.DoesNotExist:
            raise Http404

        if not _matches_public_tracking(service_request, tracking_code, contact):
            return Response(
                {"detail": "Informations de suivi invalides."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ServiceRequestDetailSerializer(
            service_request,
            context={"request": request, "include_private_events": False},
        )
        return Response(serializer.data)


class EServiceRequestDetailView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def get(self, request, request_id: int):
        try:
            service_request = ServiceRequest.objects.select_related("service_type").prefetch_related(
                "attachments", "status_events"
            ).get(pk=request_id)
        except ServiceRequest.DoesNotExist:
            raise Http404

        if not _can_access_request(request, service_request):
            return Response({"detail": "Accès refusé."}, status=status.HTTP_403_FORBIDDEN)

        serializer = ServiceRequestDetailSerializer(
            service_request,
            context={"request": request, "include_private_events": True},
        )
        return Response(serializer.data)


class EServiceAttachmentUploadView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "eservices_public_create"

    def post(self, request, request_id: int):
        try:
            service_request = ServiceRequest.objects.select_related("service_type").get(pk=request_id)
        except ServiceRequest.DoesNotExist:
            raise Http404

        serializer = ServiceAttachmentUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        tracking_code = serializer.validated_data.get("tracking_code", "")
        contact = serializer.validated_data.get("contact", "")
        if not _can_access_request(request, service_request):
            if not _matches_public_tracking(service_request, tracking_code, contact):
                return Response({"detail": "Accès refusé."}, status=status.HTTP_403_FORBIDDEN)

        upload = serializer.validated_data["file"]
        checksum_hash = hashlib.sha256(upload.read()).hexdigest()
        upload.seek(0)

        attachment = ServiceAttachment.objects.create(
            service_request=service_request,
            file=upload,
            original_name=upload.name,
            content_type=getattr(upload, "content_type", ""),
            size=upload.size,
            checksum=checksum_hash,
            uploaded_by=request.user if request.user.is_authenticated else None,
        )
        ServiceStatusEvent.objects.create(
            service_request=service_request,
            from_status=service_request.status,
            to_status=service_request.status,
            comment=f"Pièce jointe ajoutée: {attachment.original_name}",
            changed_by=request.user if request.user.is_authenticated else None,
            is_public=True,
        )

        return Response(
            ServiceAttachmentSerializer(attachment, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class EServiceRequestTransitionView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def post(self, request, request_id: int):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Accès réservé à l'administration."}, status=status.HTTP_403_FORBIDDEN)

        try:
            service_request = ServiceRequest.objects.select_related("service_type").get(pk=request_id)
        except ServiceRequest.DoesNotExist:
            raise Http404

        serializer = ServiceRequestTransitionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        from_status = service_request.status
        to_status = serializer.validated_data["to_status"]
        comment = serializer.validated_data.get("comment", "")
        is_public = serializer.validated_data.get("is_public", True)

        if from_status != to_status:
            service_request.status = to_status
            service_request.save(update_fields=["status", "updated_at"])

        ServiceStatusEvent.objects.create(
            service_request=service_request,
            from_status=from_status,
            to_status=to_status,
            comment=comment,
            changed_by=request.user,
            is_public=is_public,
        )

        _notify_eservice(
            recipients=[service_request.requester_email],
            subject=f"[PABPS e-services] Dossier {service_request.reference} — {to_status}",
            message=(
                f"Votre dossier {service_request.reference} a été mis à jour.\n"
                f"Nouveau statut: {service_request.get_status_display()}\n\n"
                f"{comment}".strip()
            ),
        )
        _notify_whatsapp_sms(
            service_request,
            event="status_changed",
            message=(
                f"PABPS: dossier {service_request.reference} -> "
                f"{service_request.get_status_display()}."
            ),
        )

        detail = ServiceRequestDetailSerializer(
            service_request,
            context={"request": request, "include_private_events": True},
        )
        return Response(detail.data)


# =============================================================================
# Configuration globale du site
# =============================================================================
class SiteConfigView(APIView):
    """Retourne la configuration globale du site (settings + navigation + bannière)."""
    permission_classes = [AllowAny]
    throttle_classes = []

    def get(self, request):
        cache_key = "api:site_config"
        data = cache.get(cache_key)

        if data is None:
            site = get_current_site(request)

            def get_menu_data(slug: str) -> dict:
                try:
                    menu = NavigationMenu.objects.prefetch_related(
                        "items__link_page",
                        "items__cta_primary_page",
                        "items__cta_secondary_page",
                        "items__promo_image",
                        "items__promo_cta_page",
                        "items__quick_links__link_page",
                        "items__data_widgets__link_page",
                        "items__children__link_page",
                        "items__children__children__link_page",
                    ).get(slug=slug)
                except NavigationMenu.DoesNotExist:
                    return {"slug": slug, "title": "", "items": []}
                return NavigationMenuSerializer(menu).data

            try:
                site_settings = SiteSettings.for_site(site)
                settings_data = SiteSettingsSerializer(site_settings, context={"request": request}).data
            except Exception:
                settings_data = {}

            nav_data = get_menu_data("main")
            utility_nav_data = get_menu_data("utility")
            footer_nav_data = {
                "column_1": get_menu_data("footer_col1"),
                "column_2": get_menu_data("footer_col2"),
                "column_3": get_menu_data("footer_col3"),
                "legal": get_menu_data("footer_legal"),
            }

            # Bannière active
            now = timezone.now()
            banner = SiteBanner.objects.filter(is_active=True).filter(
                models.Q(start_date__lte=now) | models.Q(start_date__isnull=True)
            ).filter(
                models.Q(end_date__gte=now) | models.Q(end_date__isnull=True)
            ).first() if hasattr(SiteBanner, "objects") else None

            data = {
                "settings": settings_data,
                "navigation": nav_data,
                "utility_navigation": utility_nav_data,
                "footer_navigation": footer_nav_data,
                "banner": {
                    "message": banner.message,
                    "type": banner.banner_type,
                    "link_url": banner.link_url,
                    "link_label": banner.link_label,
                } if banner else None,
            }
            cache.set(cache_key, data, CACHE_TTL_MEDIUM)

        return Response(data)


# =============================================================================
# Page d'accueil
# =============================================================================
class HomePageView(APIView):
    """Retourne le contenu de la page d'accueil."""

    def get(self, request):
        cache_key = "api:home_page"
        data = cache.get(cache_key)

        if data is None:
            try:
                home = HomePage.objects.live().first()
                if not home:
                    return Response({"detail": "Page d'accueil introuvable."}, status=404)
            except Exception as e:
                logger.error(f"Erreur récupération HomePage: {e}")
                return Response({"detail": "Erreur serveur."}, status=500)

            data = HomePageSerializer(home, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_MEDIUM)

        return Response(data)


# =============================================================================
# Smart Port / PCS / Data
# =============================================================================
class PortCommunityDashboardView(APIView):
    """Dashboard PCS multi-profils (Armateur, Chargeur, Passager)."""

    def get(self, request):
        cache_key = "api:pcs_dashboard"
        data = cache.get(cache_key)
        if data is None:
            roles = {
                "armateur": {"label": "Espace armateur", "kpis": [], "workflow": []},
                "chargeur": {"label": "Espace chargeur", "kpis": [], "workflow": []},
                "passager": {"label": "Espace passager", "kpis": [], "workflow": []},
            }
            generated_at = timezone.now()
            has_live_data = False

            cms_roles = PortCommunityRoleData.objects.filter(is_active=True).prefetch_related(
                "kpis",
                "workflow_steps",
            )
            for role_data in cms_roles:
                if role_data.role not in roles:
                    continue
                cms_kpis = [{"label": kpi.label, "value": kpi.value} for kpi in role_data.kpis.all()]
                cms_workflow = [step.step for step in role_data.workflow_steps.all()]
                roles[role_data.role] = {
                    "label": role_data.label or roles[role_data.role]["label"],
                    "kpis": cms_kpis,
                    "workflow": cms_workflow,
                }
                if cms_kpis or cms_workflow:
                    has_live_data = True
                if role_data.updated_at and role_data.updated_at > generated_at:
                    generated_at = role_data.updated_at

            data = {
                "generated_at": generated_at,
                "roles": roles,
                "data_source": "cms",
                "is_live": has_live_data,
            }
            cache.set(cache_key, data, CACHE_TTL_SHORT)
        return Response(data)


class PortDataSummaryView(APIView):
    """Observatoire économique simplifié (tonnages)."""

    def get(self, request):
        cache_key = "api:port_data_summary"
        data = cache.get(cache_key)
        if data is None:
            dataset = PortDataDataset.objects.filter(is_active=True).prefetch_related("series_points").order_by("-updated_at").first()
            if dataset and dataset.series_points.exists():
                series = [
                    {
                        "year": str(point.year),
                        "bois": point.bois,
                        "hydrocarbures": point.hydrocarbures,
                        "vivriers": point.vivriers,
                    }
                    for point in dataset.series_points.all().order_by("year")
                ]
                data = {
                    "generated_at": dataset.generated_at_override or dataset.updated_at or timezone.now(),
                    "series": series,
                    "meta": {
                        "unit": dataset.unit or "kilo-tonnes",
                        "source": dataset.source or "PABPS - Observatoire économique",
                    },
                    "data_source": "cms",
                    "is_live": True,
                }
            else:
                data = {
                    "generated_at": timezone.now(),
                    "series": [],
                    "meta": {
                        "unit": "kilo-tonnes",
                        "source": "PABPS - Observatoire économique",
                    },
                    "data_source": "cms",
                    "is_live": False,
                }
            cache.set(cache_key, data, CACHE_TTL_MEDIUM)
        return Response(data)


class HydrologyVigilanceView(APIView):
    """Vigilance hydrologique et alerte étiage."""

    def get(self, request):
        cache_key = "api:hydrology_vigilance"
        data = cache.get(cache_key)
        if data is None:
            def compute_status(level: float, threshold: float, margin: float = 0.2) -> str:
                if level < threshold:
                    return "alerte_etiage"
                if level < threshold + margin:
                    return "vigilance"
                return "normal"

            bulletin = HydrologyBulletin.objects.filter(is_active=True).prefetch_related(
                "station_readings"
            ).order_by("-updated_at").first()
            if bulletin and bulletin.station_readings.exists():
                margin = float(bulletin.vigilance_margin or 0.2)
                enriched = []
                for row in bulletin.station_readings.all().order_by("sort_order", "station"):
                    level = float(row.level)
                    threshold = float(row.threshold)
                    status_label = compute_status(level, threshold, margin)
                    enriched.append({
                        "station": row.station,
                        "level": level,
                        "threshold": threshold,
                        "status": status_label,
                    })

                data = {
                    "generated_at": bulletin.generated_at_override or bulletin.updated_at or timezone.now(),
                    "stations": enriched,
                    "priority_dragage": [
                        row["station"]
                        for row in enriched
                        if row["status"] in {"alerte_etiage", "vigilance"}
                    ],
                    "data_source": "cms",
                    "is_live": True,
                }
            else:
                data = {
                    "generated_at": timezone.now(),
                    "stations": [],
                    "priority_dragage": [],
                    "data_source": "cms",
                    "is_live": False,
                }
            cache.set(cache_key, data, CACHE_TTL_SHORT)
        return Response(data)


# =============================================================================
# Pages génériques (mentions légales, politique de confidentialité, etc.)
# =============================================================================
class StandardPageView(APIView):
    """Retourne le contenu d'une page standard par slug."""

    def get(self, request, slug: str):
        cache_key = f"api:standard_page:{slug}"
        data = cache.get(cache_key)

        if data is None:
            try:
                page = StandardPage.objects.live().get(slug=slug)
            except StandardPage.DoesNotExist:
                raise Http404(f"Page '{slug}' introuvable.")

            data = StandardPageSerializer(page, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)

        return Response(data)


# =============================================================================
# Gouvernance
# =============================================================================
class GovernanceView(APIView):
    def get(self, request):
        cache_key = "api:governance"
        data = cache.get(cache_key)
        if data is None:
            page = GovernancePage.objects.live().first()
            if not page:
                return Response({"detail": "Page introuvable."}, status=404)
            data = GovernancePageSerializer(page, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)
        return Response(data)


# =============================================================================
# Organisation
# =============================================================================
class OrganisationView(APIView):
    def get(self, request):
        cache_key = "api:organisation"
        data = cache.get(cache_key)
        if data is None:
            page = OrganisationPage.objects.live().first()
            if not page:
                return Response({"detail": "Page introuvable."}, status=404)
            data = OrganisationPageSerializer(page, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)
        return Response(data)


# =============================================================================
# Pages d'index éditoriales
# =============================================================================
class IndexPageView(APIView):
    def get(self, request, slug: str):
        model = INDEX_PAGE_MODELS.get(slug)
        if model is None:
            raise Http404

        cache_key = f"api:index_page:{slug}"
        data = cache.get(cache_key)
        if data is None:
            try:
                page = model.objects.live().get(slug=slug)
            except model.DoesNotExist:
                raise Http404
            data = IndexPageSerializer(page, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)
        return Response(data)


# =============================================================================
# Sites portuaires
# =============================================================================
class PortSiteListView(APIView):
    def get(self, request):
        cache_key = "api:port_sites"
        data = cache.get(cache_key)
        if data is None:
            port_type = request.query_params.get("type")
            qs = PortSitePage.objects.live().order_by("title")
            if port_type:
                qs = qs.filter(port_type=port_type)
            data = PortSiteListSerializer(qs, many=True, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)
        return Response(data)


class PortSiteDetailView(APIView):
    def get(self, request, slug: str):
        cache_key = f"api:port_site:{slug}"
        data = cache.get(cache_key)
        if data is None:
            try:
                page = PortSitePage.objects.live().get(slug=slug)
            except PortSitePage.DoesNotExist:
                raise Http404
            data = PortSitePageSerializer(page, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)
        return Response(data)


# =============================================================================
# Trafic fluvial
# =============================================================================
class FluvialCarrierListView(APIView):
    """Répertoire des compagnies publiées dans la rubrique Trafic fluvial."""

    def get(self, request):
        cache_key = "api:fluvial_carriers"
        data = cache.get(cache_key)
        if data is None:
            qs = PassengerCarrier.objects.filter(is_active=True).order_by("display_order", "name")
            data = PassengerCarrierSerializer(qs, many=True).data
            cache.set(cache_key, data, CACHE_TTL_MEDIUM)
        return Response(data)


# =============================================================================
# Partenaires institutionnels
# =============================================================================
class PartnerListView(APIView):
    """Liste des partenaires affichés sur la page d'accueil."""

    permission_classes = [AllowAny]

    def get(self, request):
        cache_key = "api:partners:v2"
        data = cache.get(cache_key)
        if data is None:
            from apps.core.models import Partner
            from .serializers import PartnerSerializer
            qs = Partner.objects.filter(is_active=True).order_by("order", "name")
            data = PartnerSerializer(qs, many=True, context={"request": request}).data
            cache.set(cache_key, data, CACHE_TTL_LONG)
        return Response(data)


# Suivi des bateaux — Beach Brazzaville
# =============================================================================
class VesselMovementListView(APIView):
    """Rotations de bateaux saisies manuellement par le PABPS."""

    def get(self, request):
        cache_key = "api:vessel_movements"
        data = cache.get(cache_key)
        if data is None:
            from .serializers import VesselMovementSerializer
            qs = VesselMovement.objects.filter(is_active=True)
            data = VesselMovementSerializer(qs, many=True).data
            cache.set(cache_key, data, CACHE_TTL_SHORT)
        return Response(data)


# =============================================================================
# Services
# =============================================================================
class ServiceListView(APIView):
    def get(self, request):
        category = request.query_params.get("category")
        qs = ServicePage.objects.live().order_by("title")
        if category:
            qs = qs.filter(category=category)
        data = ServicePageSerializer(qs, many=True, context={"request": request}).data
        return Response(data)


class ServiceDetailView(APIView):
    def get(self, request, slug: str):
        try:
            page = ServicePage.objects.live().get(slug=slug)
        except ServicePage.DoesNotExist:
            raise Http404
        return Response(ServicePageSerializer(page, context={"request": request}).data)


# =============================================================================
# Tarifs
# =============================================================================
class TariffListView(APIView):
    def get(self, request):
        pages = TariffPage.objects.live().order_by("-effective_date")
        data = TariffPageSerializer(pages, many=True, context={"request": request}).data
        return Response(data)


class TariffDetailView(APIView):
    def get(self, request, slug: str):
        try:
            page = TariffPage.objects.live().get(slug=slug)
        except TariffPage.DoesNotExist:
            raise Http404
        return Response(TariffPageSerializer(page, context={"request": request}).data)


# =============================================================================
# Textes officiels
# =============================================================================
class OfficialTextListView(APIView):
    def get(self, request):
        text_type = request.query_params.get("type")
        in_force = request.query_params.get("in_force")
        qs = OfficialTextPage.objects.live().order_by("-publication_date")

        if text_type:
            qs = qs.filter(text_type=text_type)
        if in_force == "true":
            qs = qs.filter(is_in_force=True)

        paginator = StandardResultsPagination()
        result_page = paginator.paginate_queryset(qs, request)
        serializer = OfficialTextListSerializer(result_page, many=True, context={"request": request})
        return paginator.get_paginated_response(serializer.data)


class OfficialTextDetailView(APIView):
    def get(self, request, slug: str):
        try:
            page = OfficialTextPage.objects.live().get(slug=slug)
        except OfficialTextPage.DoesNotExist:
            raise Http404
        return Response(OfficialTextDetailSerializer(page).data)


# =============================================================================
# Publications
# =============================================================================
class PublicationListView(APIView):
    def get(self, request):
        pub_type = request.query_params.get("type")
        featured = request.query_params.get("featured")
        qs = PublicationPage.objects.live().order_by("-publication_date")

        if pub_type:
            qs = qs.filter(pub_type=pub_type)
        if featured == "true":
            qs = qs.filter(is_featured=True)

        paginator = StandardResultsPagination()
        result_page = paginator.paginate_queryset(qs, request)
        serializer = PublicationListSerializer(result_page, many=True, context={"request": request})
        return paginator.get_paginated_response(serializer.data)


class PublicationDetailView(APIView):
    def get(self, request, slug: str):
        try:
            page = PublicationPage.objects.live().get(slug=slug)
        except PublicationPage.DoesNotExist:
            raise Http404
        return Response(PublicationDetailSerializer(page, context={"request": request}).data)


# =============================================================================
# Actualités
# =============================================================================
class NewsListView(APIView):
    def get(self, request):
        category_slug = request.query_params.get("category")
        featured = request.query_params.get("featured")
        limit = request.query_params.get("limit")

        qs = NewsPage.objects.live().select_related("category").order_by("-news_date")

        if category_slug:
            qs = qs.filter(category__slug=category_slug)
        if featured == "true":
            qs = qs.filter(is_featured=True)

        # Limite directe pour les widgets (sans pagination)
        if limit:
            try:
                qs = qs[:int(limit)]
                return Response(NewsListSerializer(qs, many=True, context={"request": request}).data)
            except (ValueError, TypeError):
                pass

        paginator = StandardResultsPagination()
        result_page = paginator.paginate_queryset(qs, request)
        serializer = NewsListSerializer(result_page, many=True, context={"request": request})
        return paginator.get_paginated_response(serializer.data)


class NewsDetailView(APIView):
    def get(self, request, slug: str):
        try:
            page = NewsPage.objects.live().select_related("category").get(slug=slug)
        except NewsPage.DoesNotExist:
            raise Http404
        return Response(NewsDetailSerializer(page, context={"request": request}).data)


class NewsCategoryListView(APIView):
    def get(self, request):
        categories = NewsCategory.objects.all()
        return Response(
            [{"id": c.id, "name": c.name, "slug": c.slug, "color": c.color} for c in categories]
        )


# =============================================================================
# Appels d'offres
# =============================================================================
class TenderListView(APIView):
    def get(self, request):
        tender_status = request.query_params.get("status")
        qs = TenderPage.objects.live().order_by("-tender_date")

        if tender_status:
            qs = qs.filter(status=tender_status)

        paginator = StandardResultsPagination()
        result_page = paginator.paginate_queryset(qs, request)
        serializer = TenderListSerializer(result_page, many=True, context={"request": request})
        return paginator.get_paginated_response(serializer.data)


class TenderDetailView(APIView):
    def get(self, request, slug: str):
        try:
            page = TenderPage.objects.live().get(slug=slug)
        except TenderPage.DoesNotExist:
            raise Http404
        return Response(TenderDetailSerializer(page, context={"request": request}).data)


# =============================================================================
# Centre documentaire
# =============================================================================
class DocumentCategoryListView(APIView):
    def get(self, request):
        categories = DocumentCategory.objects.all()
        return Response(DocumentCategorySerializer(categories, many=True).data)


class LibraryDocumentListView(APIView):
    def get(self, request):
        category_slug = request.query_params.get("category")
        doc_type = request.query_params.get("type")
        search = request.query_params.get("search")
        featured = request.query_params.get("featured")

        qs = LibraryDocument.objects.filter(status="publie").select_related(
            "category", "wagtail_doc"
        ).order_by("-publication_date")

        if category_slug:
            qs = qs.filter(category__slug=category_slug)
        if doc_type:
            qs = qs.filter(doc_type=doc_type)
        if featured == "true":
            qs = qs.filter(is_featured=True)
        if search:
            qs = qs.filter(
                models.Q(title__icontains=search)
                | models.Q(description__icontains=search)
                | models.Q(tags__icontains=search)
            )

        paginator = StandardResultsPagination()
        result_page = paginator.paginate_queryset(qs, request)
        serializer = LibraryDocumentSerializer(result_page, many=True, context={"request": request})
        return paginator.get_paginated_response(serializer.data)


class LibraryDocumentDownloadView(APIView):
    """Enregistre le téléchargement et redirige vers le fichier."""

    def post(self, request, doc_id: int):
        try:
            doc = LibraryDocument.objects.get(pk=doc_id, status="publie")
        except LibraryDocument.DoesNotExist:
            raise Http404
        doc.increment_download()
        return Response({"url": doc.file_url})


# =============================================================================
# Page contact
# =============================================================================
class ContactPageView(APIView):
    def get(self, request):
        page = ContactPage.objects.live().first()
        if not page:
            return Response({"detail": "Page introuvable."}, status=404)
        return Response(ContactPageSerializer(page, context={"request": request}).data)


class ContactSubmitView(APIView):
    """Soumission du formulaire de contact."""

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"

    def post(self, request):
        serializer = ContactFormSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        port_concerne = data.get("port_concerne", "").strip()
        message_body = data["message"]
        if port_concerne:
            message_body = f"[Port concerné: {port_concerne}]\n\n{message_body}"

        # Sauvegarder en base
        submission = ContactSubmission.objects.create(
            full_name=data["full_name"],
            email=data["email"],
            phone=data.get("phone", ""),
            organization=data.get("organization", ""),
            subject_type=data["subject_type"],
            subject=data["subject"],
            message=message_body,
            consent_given=data["consent_given"],
            ip_address=get_client_ip(request),
        )

        # Envoyer email de notification
        try:
            recipient = getattr(settings, "CONTACT_EMAIL_RECIPIENT", "contact@pabps.cg")
            send_mail(
                subject=f"[PABPS Contact] {data['subject']}",
                message=(
                    f"Nouveau message de contact reçu.\n\n"
                    f"Nom : {data['full_name']}\n"
                    f"Email : {data['email']}\n"
                    f"Téléphone : {data.get('phone', 'N/A')}\n"
                    f"Organisation : {data.get('organization', 'N/A')}\n"
                    f"Port concerné : {port_concerne or 'Non précisé'}\n"
                    f"Type : {data['subject_type']}\n"
                    f"Objet : {data['subject']}\n\n"
                    f"Message :\n{data['message']}"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient],
                fail_silently=True,
            )
        except Exception as e:
            logger.warning(f"Erreur envoi email contact: {e}")

        return Response(
            {"message": "Votre message a bien été envoyé. Nous vous répondrons dans les meilleurs délais."},
            status=status.HTTP_201_CREATED,
        )


# =============================================================================
# FAQ
# =============================================================================
class FAQView(APIView):
    def get(self, request):
        page = FAQPage.objects.live().first()
        if not page:
            return Response({"detail": "Page introuvable."}, status=404)
        return Response(FAQPageSerializer(page, context={"request": request}).data)


# =============================================================================
# Recherche globale
# =============================================================================
class SearchView(APIView):
    """Recherche full-text dans toutes les pages et documents."""

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if len(query) < 2:
            return Response(
                {"detail": "La recherche doit contenir au moins 2 caractères."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        from wagtail.search.backends import get_search_backend
        backend = get_search_backend()

        # Recherche dans les pages publiées
        results = backend.search(query, Page.objects.live().public(), order_by_relevance=True)[:20]

        data = []
        for page in results:
            specific = page.specific
            excerpt = getattr(specific, "search_description", "")
            if not excerpt and hasattr(specific, "intro"):
                excerpt = getattr(specific, "intro", "")[:200]
            page_data = {
                "id": page.id,
                "title": page.title,
                "url": page.url,
                "type": specific.__class__.__name__,
                "excerpt": excerpt,
            }
            data.append(page_data)

        # Recherche aussi dans les documents
        docs = LibraryDocument.objects.filter(
            status="publie",
            title__icontains=query,
        )[:10]
        for doc in docs:
            data.append({
                "id": doc.id,
                "title": doc.title,
                "url": doc.file_url,
                "type": "Document",
                "excerpt": doc.description[:200],
            })

        return Response({"query": query, "count": len(data), "results": data})


# =============================================================================
# Sitemap data (pour le frontend)
# =============================================================================
class SitemapDataView(APIView):
    """Retourne la liste des URLs pour générer le sitemap.xml côté frontend."""

    def get(self, request):
        cache_key = "api:sitemap_data"
        data = cache.get(cache_key)

        if data is None:
            pages = Page.objects.live().public().values(
                "id", "slug", "url_path", "last_published_at"
            )
            data = list(pages)
            cache.set(cache_key, data, CACHE_TTL_LONG)

        return Response(data)


# =============================================================================
# Helper
# =============================================================================
def get_client_ip(request) -> str:
    """Extrait l'adresse IP réelle du client (derrière un proxy)."""
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        return x_forwarded_for.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "")


# Résoudre import tardif
import django.db.models as models
