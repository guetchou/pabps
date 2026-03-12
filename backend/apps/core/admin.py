from django.contrib import admin

from .models import PortalAccessProfile


@admin.register(PortalAccessProfile)
class PortalAccessProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "organization", "is_active", "updated_at")
    list_filter = ("role", "is_active")
    search_fields = ("user__username", "user__email", "organization")
    autocomplete_fields = ("user",)
