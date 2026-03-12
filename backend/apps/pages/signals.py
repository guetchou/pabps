from django.core.cache import cache
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import (
    ContactPage,
    DocumentIndexPage,
    FAQPage,
    GovernancePage,
    HomePage,
    NewsIndexPage,
    OfficialTextIndexPage,
    PortSiteIndexManualStat,
    OrganisationPage,
    PortSitePage,
    PortSiteIndexPage,
    PublicationIndexPage,
    ServiceIndexPage,
    StandardPage,
    TenderIndexPage,
)


@receiver(post_save, sender=StandardPage)
@receiver(post_delete, sender=StandardPage)
def invalidate_standard_page_cache(sender, instance, **kwargs):
    cache.delete(f"api:standard_page:{instance.slug}")


@receiver(post_save, sender=HomePage)
@receiver(post_delete, sender=HomePage)
def invalidate_home_page_cache(**kwargs):
    cache.delete("api:home_page")
    cache.delete("api:index_page:sites-portuaires")


@receiver(post_save, sender=GovernancePage)
@receiver(post_delete, sender=GovernancePage)
def invalidate_governance_cache(**kwargs):
    cache.delete("api:governance")


@receiver(post_save, sender=OrganisationPage)
@receiver(post_delete, sender=OrganisationPage)
def invalidate_organisation_cache(**kwargs):
    cache.delete("api:organisation")


@receiver(post_save, sender=ContactPage)
@receiver(post_delete, sender=ContactPage)
def invalidate_contact_page_cache(**kwargs):
    cache.delete("api:contact")


@receiver(post_save, sender=FAQPage)
@receiver(post_delete, sender=FAQPage)
def invalidate_faq_cache(**kwargs):
    cache.delete("api:faq")


INDEX_PAGE_SLUGS = {
    ServiceIndexPage: "prestations",
    PortSiteIndexPage: "sites-portuaires",
    OfficialTextIndexPage: "textes-officiels",
    PublicationIndexPage: "publications",
    NewsIndexPage: "actualites",
    TenderIndexPage: "appels-offres",
    DocumentIndexPage: "documents",
}


@receiver(post_save, sender=ServiceIndexPage)
@receiver(post_delete, sender=ServiceIndexPage)
@receiver(post_save, sender=PortSiteIndexPage)
@receiver(post_delete, sender=PortSiteIndexPage)
@receiver(post_save, sender=OfficialTextIndexPage)
@receiver(post_delete, sender=OfficialTextIndexPage)
@receiver(post_save, sender=PublicationIndexPage)
@receiver(post_delete, sender=PublicationIndexPage)
@receiver(post_save, sender=NewsIndexPage)
@receiver(post_delete, sender=NewsIndexPage)
@receiver(post_save, sender=TenderIndexPage)
@receiver(post_delete, sender=TenderIndexPage)
@receiver(post_save, sender=DocumentIndexPage)
@receiver(post_delete, sender=DocumentIndexPage)
def invalidate_index_page_cache(sender, **kwargs):
    slug = INDEX_PAGE_SLUGS.get(sender)
    if slug:
        cache.delete(f"api:index_page:{slug}")


@receiver(post_save, sender=PortSitePage)
@receiver(post_delete, sender=PortSitePage)
@receiver(post_save, sender=PortSiteIndexManualStat)
@receiver(post_delete, sender=PortSiteIndexManualStat)
def invalidate_port_site_summary_cache(sender, instance, **kwargs):
    cache.delete("api:index_page:sites-portuaires")
    if isinstance(instance, PortSitePage):
        cache.delete("api:port_sites")
        cache.delete(f"api:port_site:{instance.slug}")
