# =============================================================================
# PABPS — Configuration des URLs Django
# =============================================================================

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from wagtail import urls as wagtail_urls
from wagtail.admin import urls as wagtailadmin_urls
from wagtail.documents import urls as wagtaildocs_urls

urlpatterns = [
    # API publique v1 (DRF custom — alimentant le frontend Next.js)
    path("api/v1/", include("apps.api.urls", namespace="api_v1")),

    # Django admin (opérations techniques, dashboard SLA e-services)
    path("admin/", admin.site.urls),

    # Administration Wagtail (back-office éditorial)
    path("cms/", include(wagtailadmin_urls)),

    # Téléchargement documents Wagtail (chemin interne — /documents/ est réservé au frontend)
    path("wagtail-docs/", include(wagtaildocs_urls)),

    # Pages Wagtail (headless — non utilisé par le frontend mais utile pour preview)
    path("", include(wagtail_urls)),
]

# Servir les médias localement en développement
if settings.DEBUG:
    from django.conf.urls.static import static as dev_static
    urlpatterns += dev_static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += dev_static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

    # Django Debug Toolbar
    try:
        import debug_toolbar
        urlpatterns = [path("__debug__/", include(debug_toolbar.urls))] + urlpatterns
    except ImportError:
        pass
