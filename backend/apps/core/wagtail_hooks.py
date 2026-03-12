# =============================================================================
# PABPS — Wagtail Hooks
# Personnalisation du back-office éditorial
# =============================================================================

from django.urls import path, reverse
from wagtail import hooks
from wagtail.admin.auth import any_permission_required
from wagtail.admin.menu import MenuItem

from .operational_admin import (
    operations_dashboard_view,
    operations_export_carriers_view,
    operations_export_movements_view,
)

@hooks.register("construct_main_menu")
def order_main_menu(request, menu_items):
    """Réordonner les éléments du menu principal Wagtail."""
    # Ordre personnalisé pour les éditeurs PABPS
    order = {
        "explorer": 0,
        "images": 1,
        "documents": 2,
        "snippets": 3,
        "operations": 4,
        "reports": 5,
        "settings": 6,
    }
    menu_items.sort(key=lambda item: order.get(item.name, 99))


@hooks.register("construct_explorer_page_queryset")
def restrict_editor_access(parent_page, pages, request):
    """Restreindre l'accès aux pages selon le rôle de l'éditeur."""
    # Les éditeurs standard ne voient que les pages publiées ou en brouillon
    if not request.user.is_superuser:
        # On pourrait ici filtrer par groupe / permission
        pass
    return pages


@hooks.register("register_admin_urls")
def register_operational_admin_urls():
    guarded_dashboard = any_permission_required(
        "core.change_passengercarrier",
        "core.change_vesselmovement",
    )(operations_dashboard_view)
    guarded_export = any_permission_required(
        "core.change_passengercarrier",
        "core.change_vesselmovement",
    )
    return [
        path("operations/", guarded_dashboard, name="core_operations_dashboard"),
        path(
            "operations/export/carriers/",
            guarded_export(operations_export_carriers_view),
            name="core_operations_export_carriers",
        ),
        path(
            "operations/export/movements/",
            guarded_export(operations_export_movements_view),
            name="core_operations_export_movements",
        ),
    ]


@hooks.register("register_admin_menu_item")
def register_operational_menu_item():
    return MenuItem(
        "Exploitation",
        reverse("core_operations_dashboard"),
        name="operations",
        icon_name="snippet",
        order=450,
    )
