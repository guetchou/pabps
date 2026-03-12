from __future__ import annotations

import csv
from dataclasses import dataclass
from datetime import datetime, timedelta

from django import forms
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import redirect
from django.template.response import TemplateResponse
from django.urls import reverse
from django.utils import timezone
from wagtail.admin import messages

from .models import PassengerCarrier, VesselMovement

VALIDITY_LABELS = {
    "valide": "Valide",
    "a_renouveler": "A renouveler",
    "expire": "Expire",
    "a_venir": "A venir",
}

FRESHNESS_LABELS = {
    "fresh": "A jour",
    "watch": "A surveiller",
    "stale": "A verifier",
}

BULK_CARRIER_ACTIONS = [
    ("verify_now", "Verifier maintenant"),
    ("extend_90d", "Prolonger de 90 jours"),
    ("set_confidence_verifiee", "Passer en confiance verifiee"),
]

BULK_MOVEMENT_ACTIONS = [
    ("report_now", "Pointer maintenant"),
    ("set_alert_attention", "Passer en alerte attention"),
    ("set_alert_urgent", "Passer en alerte urgente"),
    ("set_status_a_quai", "Passer au statut a quai"),
]


def get_carrier_validity_status(carrier: PassengerCarrier) -> str:
    today = timezone.localdate()
    if carrier.validity_end and carrier.validity_end < today:
        return "expire"
    if carrier.validity_start and carrier.validity_start > today:
        return "a_venir"
    if carrier.validity_end and (carrier.validity_end - today).days <= 30:
        return "a_renouveler"
    return "valide"


def get_carrier_freshness_status(carrier: PassengerCarrier) -> str:
    reference = carrier.last_verified_at or carrier.updated_at
    if not reference:
        return "stale"
    delta = timezone.now() - reference
    if delta.days <= 7:
        return "fresh"
    if delta.days <= 30:
        return "watch"
    return "stale"


def get_movement_freshness_status(movement: VesselMovement) -> str:
    reference = movement.last_reported_at or movement.updated_at
    if not reference:
        return "stale"
    elapsed = timezone.now() - reference
    if elapsed.total_seconds() <= 3600:
        return "fresh"
    if elapsed.total_seconds() <= 10800:
        return "watch"
    return "stale"


class CarrierQuickUpdateForm(forms.Form):
    carrier_id = forms.IntegerField(widget=forms.HiddenInput())
    validity_end = forms.DateField(
        required=False,
        widget=forms.DateInput(attrs={"type": "date"}),
        label="Fin validite",
    )
    data_confidence = forms.ChoiceField(choices=PassengerCarrier.DATA_CONFIDENCE_CHOICES, label="Confiance")
    update_channel = forms.ChoiceField(choices=PassengerCarrier.UPDATE_CHANNEL_CHOICES, label="Canal")
    safety_note = forms.CharField(
        required=False,
        max_length=255,
        widget=forms.TextInput(attrs={"placeholder": "Note securite / instruction"}),
        label="Note securite",
    )


class VesselMovementQuickUpdateForm(forms.Form):
    movement_id = forms.IntegerField(widget=forms.HiddenInput())
    board_view = forms.ChoiceField(choices=VesselMovement.BOARD_VIEW_CHOICES, label="Vue")
    service_mode = forms.ChoiceField(choices=VesselMovement.SERVICE_MODE_CHOICES, label="Service")
    commercial_status = forms.ChoiceField(
        required=False,
        choices=[("", "Sans statut commercial"), *VesselMovement.COMMERCIAL_STATUS_CHOICES],
        label="Statut commercial",
    )
    status = forms.ChoiceField(choices=VesselMovement.STATUS_CHOICES, label="Statut")
    alert_level = forms.ChoiceField(choices=VesselMovement.ALERT_LEVEL_CHOICES, label="Alerte")
    data_confidence = forms.ChoiceField(choices=VesselMovement.DATA_CONFIDENCE_CHOICES, label="Confiance")
    update_channel = forms.ChoiceField(choices=VesselMovement.UPDATE_CHANNEL_CHOICES, label="Canal")
    status_note = forms.CharField(
        required=False,
        max_length=255,
        widget=forms.TextInput(attrs={"placeholder": "Derniere information operations"}),
        label="Note operationnelle",
    )


class CarrierFilterForm(forms.Form):
    q = forms.CharField(required=False, label="Recherche")
    service_type = forms.ChoiceField(
        required=False,
        choices=[("", "Tous services"), *PassengerCarrier.SERVICE_CHOICES],
        label="Service",
    )
    validity = forms.ChoiceField(
        required=False,
        choices=[("", "Toutes validites"), *[(key, label) for key, label in VALIDITY_LABELS.items()]],
        label="Validite",
    )
    freshness = forms.ChoiceField(
        required=False,
        choices=[("", "Toute fraicheur"), *[(key, label) for key, label in FRESHNESS_LABELS.items()]],
        label="Fraicheur",
    )


class MovementFilterForm(forms.Form):
    q = forms.CharField(required=False, label="Recherche")
    board_view = forms.ChoiceField(
        required=False,
        choices=[("", "Toutes vues"), *VesselMovement.BOARD_VIEW_CHOICES],
        label="Vue",
    )
    service_mode = forms.ChoiceField(
        required=False,
        choices=[("", "Tous services"), *VesselMovement.SERVICE_MODE_CHOICES],
        label="Service",
    )
    commercial_status = forms.ChoiceField(
        required=False,
        choices=[("", "Tous statuts service"), *VesselMovement.COMMERCIAL_STATUS_CHOICES],
        label="Statut service",
    )
    status = forms.ChoiceField(
        required=False,
        choices=[("", "Tous statuts mouvement"), *VesselMovement.STATUS_CHOICES],
        label="Mouvement",
    )
    alert_level = forms.ChoiceField(
        required=False,
        choices=[("", "Toutes alertes"), *VesselMovement.ALERT_LEVEL_CHOICES],
        label="Alerte",
    )
    freshness = forms.ChoiceField(
        required=False,
        choices=[("", "Toute fraicheur"), *[(key, label) for key, label in FRESHNESS_LABELS.items()]],
        label="Fraicheur",
    )


@dataclass
class CarrierRow:
    carrier: PassengerCarrier
    form: CarrierQuickUpdateForm
    validity_status: str
    validity_label: str
    freshness_status: str
    freshness_label: str
    edit_url: str


@dataclass
class MovementRow:
    movement: VesselMovement
    form: VesselMovementQuickUpdateForm
    freshness_status: str
    freshness_label: str
    edit_url: str


@dataclass
class ActivityItem:
    section: str
    title: str
    detail: str
    timestamp: object
    edit_url: str


def _apply_carrier_filters(queryset, filters: dict[str, str]):
    q = filters.get("q", "").strip()
    service_type = filters.get("service_type", "").strip()
    validity = filters.get("validity", "").strip()
    freshness = filters.get("freshness", "").strip()

    if q:
        queryset = queryset.filter(Q(name__icontains=q) | Q(route__icontains=q))
    if service_type:
        queryset = queryset.filter(service_type=service_type)

    results = []
    for carrier in queryset.order_by("display_order", "name"):
        validity_status = get_carrier_validity_status(carrier)
        freshness_status = get_carrier_freshness_status(carrier)
        if validity and validity_status != validity:
            continue
        if freshness and freshness_status != freshness:
            continue
        results.append((carrier, validity_status, freshness_status))
    return results


def _apply_movement_filters(queryset, filters: dict[str, str]):
    q = filters.get("q", "").strip()
    board_view = filters.get("board_view", "").strip()
    service_mode = filters.get("service_mode", "").strip()
    commercial_status = filters.get("commercial_status", "").strip()
    status = filters.get("status", "").strip()
    alert_level = filters.get("alert_level", "").strip()
    freshness = filters.get("freshness", "").strip()

    if q:
        queryset = queryset.filter(Q(vessel_name__icontains=q) | Q(route__icontains=q))
    if board_view:
        queryset = queryset.filter(board_view=board_view)
    if service_mode:
        queryset = queryset.filter(service_mode=service_mode)
    if commercial_status:
        queryset = queryset.filter(commercial_status=commercial_status)
    if status:
        queryset = queryset.filter(status=status)
    if alert_level:
        queryset = queryset.filter(alert_level=alert_level)

    results = []
    for movement in queryset.order_by("-last_reported_at", "-updated_at"):
        freshness_status = get_movement_freshness_status(movement)
        if freshness and freshness_status != freshness:
            continue
        results.append((movement, freshness_status))
    return results


def _build_carrier_rows(filters: dict[str, str]) -> list[CarrierRow]:
    queryset = PassengerCarrier.objects.filter(is_active=True)
    rows: list[CarrierRow] = []
    for carrier, validity_status, freshness_status in _apply_carrier_filters(queryset, filters):
        form = CarrierQuickUpdateForm(
            prefix=f"carrier-{carrier.pk}",
            initial={
                "carrier_id": carrier.pk,
                "validity_end": carrier.validity_end,
                "data_confidence": carrier.data_confidence,
                "update_channel": carrier.update_channel,
                "safety_note": carrier.safety_note,
            },
        )
        rows.append(
            CarrierRow(
                carrier=carrier,
                form=form,
                validity_status=validity_status,
                validity_label=VALIDITY_LABELS[validity_status],
                freshness_status=freshness_status,
                freshness_label=FRESHNESS_LABELS[freshness_status],
                edit_url=reverse("wagtailsnippets_core_passengercarrier:edit", args=[carrier.pk]),
            )
        )
    return rows


def _build_movement_rows(filters: dict[str, str]) -> list[MovementRow]:
    queryset = VesselMovement.objects.filter(is_active=True)
    rows: list[MovementRow] = []
    for movement, freshness_status in _apply_movement_filters(queryset, filters):
        form = VesselMovementQuickUpdateForm(
            prefix=f"movement-{movement.pk}",
            initial={
                "movement_id": movement.pk,
                "board_view": movement.board_view,
                "service_mode": movement.service_mode,
                "commercial_status": movement.commercial_status,
                "status": movement.status,
                "alert_level": movement.alert_level,
                "data_confidence": movement.data_confidence,
                "update_channel": movement.update_channel,
                "status_note": movement.status_note,
            },
        )
        rows.append(
            MovementRow(
                movement=movement,
                form=form,
                freshness_status=freshness_status,
                freshness_label=FRESHNESS_LABELS[freshness_status],
                edit_url=reverse("wagtailsnippets_core_vesselmovement:edit", args=[movement.pk]),
            )
        )
    return rows


def _build_activity_items() -> list[ActivityItem]:
    items: list[ActivityItem] = []
    for carrier in PassengerCarrier.objects.filter(is_active=True):
        items.append(
            ActivityItem(
                section="Trafic fluvial",
                title=carrier.name,
                detail=f"Derniere verification {carrier.last_verified_at or carrier.updated_at}",
                timestamp=carrier.last_verified_at or carrier.updated_at,
                edit_url=reverse("wagtailsnippets_core_passengercarrier:edit", args=[carrier.pk]),
            )
        )
    for movement in VesselMovement.objects.filter(is_active=True):
        items.append(
            ActivityItem(
                section="Suivi bateaux",
                title=movement.vessel_name,
                detail=f"Dernier pointage {movement.last_reported_at or movement.updated_at}",
                timestamp=movement.last_reported_at or movement.updated_at,
                edit_url=reverse("wagtailsnippets_core_vesselmovement:edit", args=[movement.pk]),
            )
        )
    return sorted(items, key=lambda item: item.timestamp or timezone.make_aware(datetime.min), reverse=True)[:10]


def _build_context(request):
    carrier_filters = {key: request.GET.get(key, "") for key in ("q", "service_type", "validity", "freshness")}
    movement_filters = {
        key: request.GET.get(f"movement-{key}", "")
        for key in ("q", "board_view", "service_mode", "commercial_status", "status", "alert_level", "freshness")
    }

    carrier_rows = _build_carrier_rows(carrier_filters)
    movement_rows = _build_movement_rows(movement_filters)
    current_query = request.GET.urlencode()

    return {
        "title": "Exploitation operationnelle",
        "carrier_rows": carrier_rows,
        "movement_rows": movement_rows,
        "carrier_filter_form": CarrierFilterForm(initial=carrier_filters),
        "carrier_filters": carrier_filters,
        "movement_filter_form": MovementFilterForm(
            prefix="movement",
            initial={
                "q": movement_filters["q"],
                "board_view": movement_filters["board_view"],
                "service_mode": movement_filters["service_mode"],
                "commercial_status": movement_filters["commercial_status"],
                "status": movement_filters["status"],
                "alert_level": movement_filters["alert_level"],
                "freshness": movement_filters["freshness"],
            }
        ),
        "movement_filters": movement_filters,
        "carrier_list_url": reverse("wagtailsnippets_core_passengercarrier:list"),
        "movement_list_url": reverse("wagtailsnippets_core_vesselmovement:list"),
        "carrier_export_url": f"{reverse('core_operations_export_carriers')}{f'?{current_query}' if current_query else ''}",
        "movement_export_url": f"{reverse('core_operations_export_movements')}{f'?{current_query}' if current_query else ''}",
        "current_path": request.get_full_path(),
        "activity_items": _build_activity_items(),
        "bulk_carrier_actions": BULK_CARRIER_ACTIONS,
        "bulk_movement_actions": BULK_MOVEMENT_ACTIONS,
        "stats": {
            "carrier_total": len(carrier_rows),
            "carrier_renew": sum(1 for row in carrier_rows if row.validity_status == "a_renouveler"),
            "carrier_expired": sum(1 for row in carrier_rows if row.validity_status == "expire"),
            "carrier_stale": sum(1 for row in carrier_rows if row.freshness_status == "stale"),
            "movement_total": len(movement_rows),
            "movement_urgent": sum(1 for row in movement_rows if row.movement.alert_level == "urgent"),
            "movement_stale": sum(1 for row in movement_rows if row.freshness_status == "stale"),
            "movement_quay": sum(1 for row in movement_rows if row.movement.status == "a_quai"),
            "movement_arrivals": sum(1 for row in movement_rows if row.movement.board_view == "arrival"),
        },
    }


def _redirect_next(request):
    next_url = request.POST.get("next") or reverse("core_operations_dashboard")
    return redirect(next_url)


def _handle_carrier_bulk_action(request):
    selected_ids = [int(value) for value in request.POST.getlist("selected_carriers") if value.isdigit()]
    action = request.POST.get("bulk_action")
    if not selected_ids:
        messages.error(request, "Selectionnez au moins une compagnie.")
        return _redirect_next(request)

    queryset = PassengerCarrier.objects.filter(pk__in=selected_ids)
    now = timezone.now()
    today = timezone.localdate()

    if action == "verify_now":
        queryset.update(last_verified_at=now)
    elif action == "extend_90d":
        for carrier in queryset:
            carrier.validity_end = (carrier.validity_end or today) + timedelta(days=90)
            carrier.last_verified_at = now
            carrier.save(update_fields=["validity_end", "last_verified_at", "updated_at"])
    elif action == "set_confidence_verifiee":
        queryset.update(data_confidence="verifiee", last_verified_at=now)
    else:
        messages.error(request, "Action groupee inconnue pour les compagnies.")
        return _redirect_next(request)

    messages.success(request, f"{queryset.count()} compagnie(s) mises a jour.")
    return _redirect_next(request)


def _handle_movement_bulk_action(request):
    selected_ids = [int(value) for value in request.POST.getlist("selected_movements") if value.isdigit()]
    action = request.POST.get("bulk_action")
    if not selected_ids:
        messages.error(request, "Selectionnez au moins une rotation.")
        return _redirect_next(request)

    queryset = VesselMovement.objects.filter(pk__in=selected_ids)
    now = timezone.now()

    if action == "report_now":
        queryset.update(last_reported_at=now)
    elif action == "set_alert_attention":
        queryset.update(alert_level="attention", last_reported_at=now)
    elif action == "set_alert_urgent":
        queryset.update(alert_level="urgent", last_reported_at=now)
    elif action == "set_status_a_quai":
        queryset.update(status="a_quai", last_reported_at=now)
    else:
        messages.error(request, "Action groupee inconnue pour les rotations.")
        return _redirect_next(request)

    messages.success(request, f"{queryset.count()} rotation(s) mises a jour.")
    return _redirect_next(request)


def _write_csv_response(filename: str, headers: list[str], rows: list[list[object]]) -> HttpResponse:
    response = HttpResponse(content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    response.write("\ufeff")
    writer = csv.writer(response)
    writer.writerow(headers)
    for row in rows:
        writer.writerow(row)
    return response


def operations_export_carriers_view(request):
    filters = {key: request.GET.get(key, "") for key in ("q", "service_type", "validity", "freshness")}
    carrier_rows = _build_carrier_rows(filters)
    rows = [
        [
            row.carrier.name,
            row.carrier.get_service_type_display(),
            row.carrier.route,
            row.validity_label,
            row.freshness_label,
            row.carrier.get_data_confidence_display(),
            row.carrier.get_update_channel_display(),
            row.carrier.contact_phone,
            row.carrier.contact_email,
            row.carrier.emergency_phone,
        ]
        for row in carrier_rows
    ]
    return _write_csv_response(
        "operations-voyageurs.csv",
        [
            "Compagnie",
            "Service",
            "Liaison",
            "Validite",
            "Fraicheur",
            "Confiance",
            "Canal",
            "Telephone",
            "Email",
            "Urgence",
        ],
        rows,
    )


def operations_export_movements_view(request):
    filters = {
        key: request.GET.get(f"movement-{key}", "")
        for key in ("q", "board_view", "service_mode", "commercial_status", "status", "alert_level", "freshness")
    }
    movement_rows = _build_movement_rows(filters)
    rows = [
        [
            row.movement.vessel_name,
            row.movement.get_board_view_display(),
            row.movement.get_service_mode_display(),
            row.movement.get_commercial_status_display() if row.movement.commercial_status else "",
            row.movement.get_status_display(),
            row.movement.get_alert_level_display(),
            row.freshness_label,
            row.movement.departure_port,
            row.movement.arrival_port,
            row.movement.operator,
            row.movement.get_update_channel_display(),
            row.movement.get_data_confidence_display(),
            row.movement.last_reported_at or row.movement.updated_at,
        ]
        for row in movement_rows
    ]
    return _write_csv_response(
        "operations-vessel-movements.csv",
        [
            "Bateau",
            "Vue",
            "Service",
            "Statut service",
            "Statut mouvement",
            "Alerte",
            "Fraicheur",
            "Depart",
            "Arrivee",
            "Operateur",
            "Canal",
            "Confiance",
            "Dernier pointage",
        ],
        rows,
    )


def operations_dashboard_view(request):
    if request.method == "POST":
        action_type = request.POST.get("action_type")

        if action_type == "carrier":
            carrier_id = request.POST.get("carrier_id")
            prefix = f"carrier-{carrier_id}"
            form = CarrierQuickUpdateForm(request.POST, prefix=prefix)
            if form.is_valid():
                carrier = PassengerCarrier.objects.get(pk=form.cleaned_data["carrier_id"])
                carrier.validity_end = form.cleaned_data["validity_end"]
                carrier.data_confidence = form.cleaned_data["data_confidence"]
                carrier.update_channel = form.cleaned_data["update_channel"]
                carrier.safety_note = form.cleaned_data["safety_note"]
                carrier.last_verified_at = timezone.now()
                carrier.save()
                messages.success(request, f"Compagnie {carrier.name} mise a jour.")
                return _redirect_next(request)
            messages.error(request, "Impossible de mettre a jour cette compagnie.")

        elif action_type == "movement":
            movement_id = request.POST.get("movement_id")
            prefix = f"movement-{movement_id}"
            form = VesselMovementQuickUpdateForm(request.POST, prefix=prefix)
            if form.is_valid():
                movement = VesselMovement.objects.get(pk=form.cleaned_data["movement_id"])
                movement.board_view = form.cleaned_data["board_view"]
                movement.service_mode = form.cleaned_data["service_mode"]
                movement.commercial_status = form.cleaned_data["commercial_status"]
                movement.status = form.cleaned_data["status"]
                movement.alert_level = form.cleaned_data["alert_level"]
                movement.data_confidence = form.cleaned_data["data_confidence"]
                movement.update_channel = form.cleaned_data["update_channel"]
                movement.status_note = form.cleaned_data["status_note"]
                movement.last_reported_at = timezone.now()
                movement.save()
                messages.success(request, f"Rotation {movement.vessel_name} mise a jour.")
                return _redirect_next(request)
            messages.error(request, "Impossible de mettre a jour cette rotation.")

        elif action_type == "carrier_bulk":
            return _handle_carrier_bulk_action(request)

        elif action_type == "movement_bulk":
            return _handle_movement_bulk_action(request)

    context = _build_context(request)
    return TemplateResponse(request, "wagtailadmin/operations/dashboard.html", context)
