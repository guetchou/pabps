from django.core.cache import cache
from django.contrib.auth import get_user_model
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import (
    NavigationDataWidget,
    NavigationItem,
    NavigationMenu,
    NavigationQuickLink,
    PassengerCarrier,
    PortalAccessProfile,
    SiteBanner,
    SiteSettings,
    VesselMovement,
)

User = get_user_model()
SITE_CONFIG_CACHE_KEY = "api:site_config"


@receiver(post_save, sender=User)
def ensure_portal_access_profile(sender, instance, created, **kwargs):
    """Crée un profil d'accès portail dès la création d'un utilisateur."""
    if created:
        PortalAccessProfile.objects.get_or_create(user=instance)


@receiver(post_save, sender=SiteSettings)
@receiver(post_delete, sender=SiteSettings)
@receiver(post_save, sender=NavigationMenu)
@receiver(post_delete, sender=NavigationMenu)
@receiver(post_save, sender=NavigationItem)
@receiver(post_delete, sender=NavigationItem)
@receiver(post_save, sender=NavigationQuickLink)
@receiver(post_delete, sender=NavigationQuickLink)
@receiver(post_save, sender=NavigationDataWidget)
@receiver(post_delete, sender=NavigationDataWidget)
@receiver(post_save, sender=SiteBanner)
@receiver(post_delete, sender=SiteBanner)
def invalidate_site_config_cache(**kwargs):
    """Garantit que la config globale reflète immédiatement les changements CMS."""
    cache.delete(SITE_CONFIG_CACHE_KEY)


@receiver(post_save, sender=PassengerCarrier)
@receiver(post_delete, sender=PassengerCarrier)
def invalidate_fluvial_carriers_cache(**kwargs):
    cache.delete("api:fluvial_carriers")


@receiver(post_save, sender=VesselMovement)
@receiver(post_delete, sender=VesselMovement)
def invalidate_vessel_movements_cache(**kwargs):
    cache.delete("api:vessel_movements")
