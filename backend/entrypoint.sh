#!/bin/bash
# =============================================================================
# PABPS — Script d'entrée du conteneur backend
# Exécute les migrations, crée le superutilisateur initial, lance le serveur
# =============================================================================

set -e

echo "============================================================"
echo "  PABPS Backend — Démarrage"
echo "============================================================"

# Attendre que la base de données soit prête
echo "[1/5] Vérification de la connexion base de données..."
python manage.py wait_for_db 2>/dev/null || {
    # Fallback si la commande personnalisée n'existe pas encore
    until python -c "
import django, sys, os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', '${DJANGO_SETTINGS_MODULE:-config.settings.development}')
django.setup()
from django.db import connection
connection.ensure_connection()
print('DB OK')
" 2>/dev/null; do
        echo "  → Base de données indisponible, attente 2s..."
        sleep 2
    done
}
echo "  → Base de données prête."

# Appliquer les migrations
echo "[2/5] Application des migrations..."
python manage.py makemigrations --noinput 2>/dev/null || true
python manage.py migrate --noinput
echo "  → Migrations appliquées."

# Créer le superutilisateur initial si DJANGO_SUPERUSER_* sont définis
echo "[3/5] Vérification superutilisateur..."
if [ -n "$DJANGO_SUPERUSER_EMAIL" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
    python manage.py createsuperuser \
        --noinput \
        --email "$DJANGO_SUPERUSER_EMAIL" \
        --username "${DJANGO_SUPERUSER_USERNAME:-admin}" 2>/dev/null || echo "  → Superutilisateur déjà existant."
else
    echo "  → Variables DJANGO_SUPERUSER_* non définies, superutilisateur ignoré."
fi

# Collecter les fichiers statiques (développement)
echo "[4/5] Collecte des fichiers statiques..."
python manage.py collectstatic --noinput --clear 2>/dev/null || true
echo "  → Fichiers statiques collectés."

# Mettre à jour le site Wagtail
echo "[5/5] Configuration du site Wagtail..."
python manage.py wagtail_update_site 2>/dev/null || true
echo "  → Site Wagtail configuré."

echo "============================================================"
echo "  Démarrage du serveur..."
echo "============================================================"

exec "$@"
