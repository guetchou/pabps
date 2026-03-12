import csv
from datetime import datetime

from django.contrib import admin
from django.http import HttpRequest, HttpResponse
from django.template.response import TemplateResponse
from django.urls import path
from django.utils import timezone

from .models import ServiceAttachment, ServiceRequest, ServiceStatusEvent, ServiceType


@admin.register(ServiceType)
class ServiceTypeAdmin(admin.ModelAdmin):
    list_display = ("title", "code", "access_mode", "sla_hours", "is_active")
    list_filter = ("access_mode", "is_active")
    search_fields = ("title", "code", "description")
    ordering = ("title",)


class ServiceAttachmentInline(admin.TabularInline):
    model = ServiceAttachment
    extra = 0
    readonly_fields = ("uploaded_at", "original_name", "content_type", "size", "checksum")


class ServiceStatusEventInline(admin.TabularInline):
    model = ServiceStatusEvent
    extra = 0
    readonly_fields = ("changed_at", "from_status", "to_status", "comment", "changed_by", "is_public")
    can_delete = False


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    change_list_template = "admin/eservices/service_request_changelist.html"
    list_display = (
        "reference",
        "service_type",
        "status",
        "source_channel",
        "requester_full_name",
        "requester_email",
        "submitted_at",
        "due_at",
    )
    list_filter = ("status", "source_channel", "service_type")
    search_fields = ("reference", "tracking_code", "requester_full_name", "requester_email")
    readonly_fields = ("reference", "tracking_code", "submitted_at", "updated_at")
    autocomplete_fields = ("requester_user",)
    inlines = [ServiceAttachmentInline, ServiceStatusEventInline]

    OPEN_STATUSES = ("soumise", "en_instruction", "en_attente_usager")

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "dashboard/",
                self.admin_site.admin_view(self.dashboard_view),
                name="eservices_servicerequest_dashboard",
            ),
            path(
                "export-csv/",
                self.admin_site.admin_view(self.export_csv_view),
                name="eservices_servicerequest_export_csv",
            ),
        ]
        return custom_urls + urls

    def _parse_date(self, value: str | None):
        if not value:
            return None
        try:
            return datetime.strptime(value, "%Y-%m-%d").date()
        except ValueError:
            return None

    def _apply_dashboard_filters(self, request: HttpRequest, qs):
        service_code = request.GET.get("service_code", "").strip()
        status = request.GET.get("status", "").strip()
        source_channel = request.GET.get("source_channel", "").strip()
        date_from = self._parse_date(request.GET.get("date_from"))
        date_to = self._parse_date(request.GET.get("date_to"))

        if service_code:
            qs = qs.filter(service_type__code=service_code)
        if status:
            qs = qs.filter(status=status)
        if source_channel:
            qs = qs.filter(source_channel=source_channel)
        if date_from:
            qs = qs.filter(submitted_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(submitted_at__date__lte=date_to)
        return qs

    def dashboard_view(self, request: HttpRequest):
        base_qs = ServiceRequest.objects.select_related("service_type").all()
        qs = self._apply_dashboard_filters(request, base_qs)
        now = timezone.now()
        overdue_qs = qs.filter(status__in=self.OPEN_STATUSES, due_at__lt=now)

        context = dict(
            self.admin_site.each_context(request),
            title="Services en ligne — Dashboard SLA",
            opts=self.model._meta,
            total_requests=qs.count(),
            open_requests=qs.filter(status__in=self.OPEN_STATUSES).count(),
            overdue_requests=overdue_qs.count(),
            approved_requests=qs.filter(status="approuvee").count(),
            rejected_requests=qs.filter(status="rejetee").count(),
            closed_requests=qs.filter(status="cloturee").count(),
            recent_requests=qs.order_by("-submitted_at")[:20],
            overdue_list=overdue_qs.order_by("due_at")[:20],
            service_types=ServiceType.objects.filter(is_active=True).order_by("title"),
            selected_service=request.GET.get("service_code", ""),
            selected_status=request.GET.get("status", ""),
            selected_source=request.GET.get("source_channel", ""),
            selected_date_from=request.GET.get("date_from", ""),
            selected_date_to=request.GET.get("date_to", ""),
            open_statuses=self.OPEN_STATUSES,
            status_choices=ServiceRequest.STATUS_CHOICES,
            source_choices=ServiceRequest.SOURCE_CHOICES,
            export_query_string=request.GET.urlencode(),
        )
        return TemplateResponse(request, "admin/eservices/dashboard.html", context)

    def export_csv_view(self, request: HttpRequest):
        qs = ServiceRequest.objects.select_related("service_type").all().order_by("-submitted_at")
        qs = self._apply_dashboard_filters(request, qs)

        response = HttpResponse(content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = "attachment; filename=eservices_demandes.csv"
        response.write("\ufeff")

        writer = csv.writer(response)
        writer.writerow(
            [
                "Reference",
                "Code suivi",
                "Service",
                "Canal",
                "Statut",
                "Nom",
                "Email",
                "Telephone",
                "Organisation",
                "Date soumission",
                "Echeance SLA",
                "Derniere maj",
            ]
        )

        for item in qs.iterator():
            writer.writerow(
                [
                    item.reference,
                    item.tracking_code,
                    item.service_type.title,
                    item.source_channel,
                    item.status,
                    item.requester_full_name,
                    item.requester_email,
                    item.requester_phone,
                    item.requester_organization,
                    item.submitted_at.isoformat(),
                    item.due_at.isoformat() if item.due_at else "",
                    item.updated_at.isoformat(),
                ]
            )
        return response


@admin.register(ServiceAttachment)
class ServiceAttachmentAdmin(admin.ModelAdmin):
    list_display = ("service_request", "original_name", "content_type", "size", "uploaded_at")
    list_filter = ("content_type",)
    search_fields = ("original_name", "service_request__reference")
    readonly_fields = ("uploaded_at",)
    autocomplete_fields = ("service_request", "uploaded_by")


@admin.register(ServiceStatusEvent)
class ServiceStatusEventAdmin(admin.ModelAdmin):
    list_display = ("service_request", "from_status", "to_status", "changed_by", "is_public", "changed_at")
    list_filter = ("to_status", "is_public")
    search_fields = ("service_request__reference", "comment")
    readonly_fields = ("changed_at",)
    autocomplete_fields = ("service_request", "changed_by")
