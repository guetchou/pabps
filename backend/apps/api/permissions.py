from rest_framework.permissions import BasePermission

from apps.core.models import PortalAccessProfile


def get_user_role(user) -> str | None:
    if not user or not user.is_authenticated:
        return None
    profile, _ = PortalAccessProfile.objects.get_or_create(user=user)
    if not profile.is_active:
        return None
    return profile.role


class BaseRolePermission(BasePermission):
    allowed_roles: set[str] = set()
    message = "Accès refusé pour ce profil métier."

    def has_permission(self, request, view):
        role = get_user_role(request.user)
        return bool(role and role in self.allowed_roles)


class IsArmateurOrAdmin(BaseRolePermission):
    allowed_roles = {"armateur", "admin"}


class IsChargeurOrAdmin(BaseRolePermission):
    allowed_roles = {"chargeur", "admin"}


class IsPassagerOrAdmin(BaseRolePermission):
    allowed_roles = {"passager", "admin"}
