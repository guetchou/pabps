from __future__ import annotations

import secrets
import string
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone


class ServiceType(models.Model):
    ACCESS_MODE_CHOICES = [
        ("public", "Public"),
        ("pro", "Portail Pro"),
        ("mixte", "Mixte (public + pro)"),
    ]

    code = models.SlugField(unique=True, verbose_name="Code service")
    title = models.CharField(max_length=180, verbose_name="Intitulé")
    description = models.TextField(blank=True, verbose_name="Description")
    access_mode = models.CharField(
        max_length=10,
        choices=ACCESS_MODE_CHOICES,
        default="mixte",
        verbose_name="Mode d'accès",
    )
    allowed_roles = models.JSONField(
        default=list,
        blank=True,
        verbose_name="Rôles Portail Pro autorisés",
        help_text="Liste: admin, armateur, chargeur, passager",
    )
    sla_hours = models.PositiveIntegerField(default=72, verbose_name="SLA (heures)")
    required_documents = models.JSONField(
        default=list,
        blank=True,
        verbose_name="Pièces requises",
    )
    is_active = models.BooleanField(default=True, verbose_name="Actif")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Service en ligne — Type"
        verbose_name_plural = "Services en ligne — Types"
        ordering = ["title"]

    def __str__(self) -> str:
        return f"{self.title} ({self.code})"


class ServiceRequest(models.Model):
    STATUS_CHOICES = [
        ("soumise", "Soumise"),
        ("en_instruction", "En instruction"),
        ("en_attente_usager", "En attente usager"),
        ("approuvee", "Approuvée"),
        ("rejetee", "Rejetée"),
        ("cloturee", "Clôturée"),
        ("annulee", "Annulée"),
    ]
    SOURCE_CHOICES = [
        ("public", "Canal public"),
        ("pro", "Portail Pro"),
    ]

    service_type = models.ForeignKey(
        ServiceType,
        on_delete=models.PROTECT,
        related_name="requests",
        verbose_name="Service",
    )
    reference = models.CharField(max_length=32, unique=True, db_index=True, editable=False)
    tracking_code = models.CharField(max_length=12, db_index=True, editable=False)
    requester_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="eservice_requests",
        verbose_name="Utilisateur (Portail Pro)",
    )
    requester_full_name = models.CharField(max_length=200, verbose_name="Nom complet")
    requester_email = models.EmailField(verbose_name="Email")
    requester_phone = models.CharField(max_length=50, blank=True, verbose_name="Téléphone")
    requester_organization = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Organisation",
    )
    source_channel = models.CharField(
        max_length=10,
        choices=SOURCE_CHOICES,
        default="public",
        verbose_name="Canal",
    )
    consent_given = models.BooleanField(default=False, verbose_name="Consentement données")
    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default="soumise",
        verbose_name="Statut",
    )
    payload = models.JSONField(default=dict, blank=True, verbose_name="Données métier")
    submitted_at = models.DateTimeField(auto_now_add=True, verbose_name="Soumise le")
    due_at = models.DateTimeField(null=True, blank=True, verbose_name="Échéance SLA")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Service en ligne — Demande"
        verbose_name_plural = "Services en ligne — Demandes"
        ordering = ["-submitted_at"]
        indexes = [
            models.Index(fields=["status", "submitted_at"]),
            models.Index(fields=["service_type", "status"]),
            models.Index(fields=["requester_email"]),
        ]

    def __str__(self) -> str:
        return f"{self.reference} — {self.service_type.title}"

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = self._generate_reference()
        if not self.tracking_code:
            self.tracking_code = self._generate_tracking_code()
        if not self.due_at and self.service_type_id:
            self.due_at = timezone.now() + timedelta(hours=max(self.service_type.sla_hours, 1))
        super().save(*args, **kwargs)

    @classmethod
    def _generate_reference(cls) -> str:
        year = timezone.now().year
        prefix = f"PABPS-{year}-"
        last_ref = (
            cls.objects.filter(reference__startswith=prefix)
            .order_by("-reference")
            .values_list("reference", flat=True)
            .first()
        )
        seq = 1
        if last_ref:
            suffix = last_ref.replace(prefix, "")
            if suffix.isdigit():
                seq = int(suffix) + 1
        return f"{prefix}{seq:06d}"

    @classmethod
    def _generate_tracking_code(cls) -> str:
        alphabet = string.ascii_uppercase + string.digits
        while True:
            code = "".join(secrets.choice(alphabet) for _ in range(10))
            if not cls.objects.filter(tracking_code=code).exists():
                return code


class ServiceAttachment(models.Model):
    service_request = models.ForeignKey(
        ServiceRequest,
        on_delete=models.CASCADE,
        related_name="attachments",
    )
    file = models.FileField(upload_to="e-services/%Y/%m/")
    original_name = models.CharField(max_length=255, blank=True)
    content_type = models.CharField(max_length=120, blank=True)
    size = models.PositiveIntegerField(default=0)
    checksum = models.CharField(max_length=64, blank=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="eservice_attachments",
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Service en ligne — Pièce jointe"
        verbose_name_plural = "Services en ligne — Pièces jointes"
        ordering = ["-uploaded_at"]

    def __str__(self) -> str:
        return self.original_name or self.file.name


class ServiceStatusEvent(models.Model):
    service_request = models.ForeignKey(
        ServiceRequest,
        on_delete=models.CASCADE,
        related_name="status_events",
    )
    from_status = models.CharField(max_length=30, blank=True, choices=ServiceRequest.STATUS_CHOICES)
    to_status = models.CharField(max_length=30, choices=ServiceRequest.STATUS_CHOICES)
    comment = models.TextField(blank=True)
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="eservice_status_events",
    )
    is_public = models.BooleanField(default=True)
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Service en ligne — Historique statut"
        verbose_name_plural = "Services en ligne — Historique statuts"
        ordering = ["-changed_at"]

    def __str__(self) -> str:
        return f"{self.service_request.reference}: {self.to_status}"
