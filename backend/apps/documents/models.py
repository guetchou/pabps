# =============================================================================
# PABPS — Modèles Centre Documentaire
# Gestion des documents institutionnels téléchargeables
# =============================================================================

from django.db import models
from wagtail.admin.panels import FieldPanel, FieldRowPanel, MultiFieldPanel


class DocumentCategory(models.Model):
    """Catégorie de document du centre documentaire."""

    name = models.CharField(max_length=100, verbose_name="Nom")
    slug = models.SlugField(unique=True, verbose_name="Identifiant URL")
    description = models.TextField(blank=True, verbose_name="Description")
    icon = models.CharField(
        max_length=50,
        blank=True,
        default="FileText",
        verbose_name="Icône Lucide",
    )
    order = models.PositiveIntegerField(default=0, verbose_name="Ordre d'affichage")

    class Meta:
        verbose_name = "Catégorie de document"
        verbose_name_plural = "Catégories de documents"
        ordering = ["order", "name"]

    def __str__(self) -> str:
        return self.name


class LibraryDocument(models.Model):
    """Document institutionnel du centre documentaire PABPS."""

    DOC_TYPE_CHOICES = [
        ("pdf", "PDF"),
        ("doc", "Word"),
        ("xls", "Excel"),
        ("ppt", "PowerPoint"),
        ("autre", "Autre"),
    ]

    STATUS_CHOICES = [
        ("publie", "Publié"),
        ("archive", "Archivé"),
        ("brouillon", "Brouillon"),
    ]

    # Identification
    title = models.CharField(max_length=300, verbose_name="Titre")
    description = models.TextField(blank=True, verbose_name="Description")
    reference = models.CharField(max_length=100, blank=True, verbose_name="Référence")

    # Classification
    category = models.ForeignKey(
        DocumentCategory,
        on_delete=models.PROTECT,
        related_name="documents",
        verbose_name="Catégorie",
    )
    doc_type = models.CharField(
        max_length=10,
        choices=DOC_TYPE_CHOICES,
        default="pdf",
        verbose_name="Type de fichier",
    )
    tags = models.CharField(
        max_length=500,
        blank=True,
        verbose_name="Mots-clés",
        help_text="Séparés par des virgules",
    )

    # Fichier — référence vers un document Wagtail
    wagtail_doc = models.ForeignKey(
        "wagtaildocs.Document",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
        verbose_name="Fichier (bibliothèque Wagtail)",
    )

    # Métadonnées éditoriales
    publication_date = models.DateField(verbose_name="Date de publication")
    issuing_direction = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Direction émettrice",
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="publie",
        verbose_name="Statut",
    )
    is_featured = models.BooleanField(
        default=False,
        verbose_name="Document mis en avant",
    )
    order = models.PositiveIntegerField(default=0, verbose_name="Ordre d'affichage")

    # Statistiques
    download_count = models.PositiveIntegerField(
        default=0,
        verbose_name="Nombre de téléchargements",
        editable=False,
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Document"
        verbose_name_plural = "Documents"
        ordering = ["-publication_date", "order"]
        indexes = [
            models.Index(fields=["status", "publication_date"]),
            models.Index(fields=["category", "status"]),
        ]

    def __str__(self) -> str:
        return self.title

    def increment_download(self) -> None:
        """Incrémente le compteur de téléchargements."""
        LibraryDocument.objects.filter(pk=self.pk).update(
            download_count=models.F("download_count") + 1
        )

    @property
    def file_url(self) -> str | None:
        """URL de téléchargement du fichier."""
        if self.wagtail_doc:
            return self.wagtail_doc.url
        return None


# =============================================================================
# Modèle de formulaire de contact (non-Page)
# =============================================================================
class ContactSubmission(models.Model):
    """Soumission du formulaire de contact."""

    SUBJECT_CHOICES = [
        ("information", "Demande d'information générale"),
        ("service", "Renseignements sur les services"),
        ("document", "Demande de document"),
        ("plainte", "Réclamation"),
        ("partenariat", "Proposition de partenariat"),
        ("presse", "Contact presse"),
        ("autre", "Autre"),
    ]

    STATUS_CHOICES = [
        ("nouveau", "Nouveau"),
        ("en_cours", "En cours de traitement"),
        ("traite", "Traité"),
        ("archive", "Archivé"),
    ]

    # Identification du demandeur
    full_name = models.CharField(max_length=200, verbose_name="Nom complet")
    email = models.EmailField(verbose_name="Email")
    phone = models.CharField(max_length=50, blank=True, verbose_name="Téléphone")
    organization = models.CharField(max_length=200, blank=True, verbose_name="Organisation")

    # Demande
    subject_type = models.CharField(
        max_length=30,
        choices=SUBJECT_CHOICES,
        verbose_name="Type de demande",
    )
    subject = models.CharField(max_length=300, verbose_name="Objet")
    message = models.TextField(verbose_name="Message")

    # Gestion interne
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="nouveau",
        verbose_name="Statut de traitement",
    )
    internal_notes = models.TextField(
        blank=True,
        verbose_name="Notes internes",
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        verbose_name="Adresse IP",
    )

    # Consentement RGPD
    consent_given = models.BooleanField(
        default=False,
        verbose_name="Consentement traitement des données",
    )

    # Timestamps
    submitted_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de soumission")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Message de contact"
        verbose_name_plural = "Messages de contact"
        ordering = ["-submitted_at"]

    def __str__(self) -> str:
        return f"{self.full_name} — {self.subject[:60]} ({self.submitted_at.date()})"
