# =============================================================================
# PABPS — Configuration Django développement
# =============================================================================

from .base import *  # noqa: F401, F403

DEBUG = True

# Accepter toutes les origines CORS en développement
CORS_ALLOW_ALL_ORIGINS = True

# Email dans la console
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

# Désactiver S3 en développement local — utiliser le stockage fichier local
DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"  # noqa: F405

INSTALLED_APPS += [  # noqa: F405
    "django_extensions",
]

# Cache Redis (même en dev) pour que les sessions persistent correctement
# Le SESSION_ENGINE cached_db requiert l'alias "sessions"
CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": REDIS_URL,  # noqa: F405
        "OPTIONS": {"CLIENT_CLASS": "django_redis.client.DefaultClient"},
        "KEY_PREFIX": "pabps_dev",
        "TIMEOUT": 300,
    },
    "sessions": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": REDIS_URL,  # noqa: F405
        "OPTIONS": {"CLIENT_CLASS": "django_redis.client.DefaultClient"},
        "KEY_PREFIX": "pabps_session_dev",
        "TIMEOUT": 1209600,  # 2 semaines
    },
}
