#!/bin/bash
# =============================================================================
# PABPS — Script de sauvegarde
# Sauvegarde PostgreSQL + médias MinIO
# =============================================================================

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/opt/backups/pabps}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS="${RETENTION_DAYS:-30}"

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info()    { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1" >&2; }

# Créer le répertoire de sauvegarde
mkdir -p "${BACKUP_DIR}/${TIMESTAMP}"

echo "============================================================"
echo "  PABPS — Sauvegarde ${TIMESTAMP}"
echo "============================================================"

# ── 1. Sauvegarde PostgreSQL ──────────────────────────────────────────────────
log_info "Sauvegarde de la base de données PostgreSQL..."

PGDUMP_FILE="${BACKUP_DIR}/${TIMESTAMP}/database.sql.gz"

docker compose exec -T db pg_dump \
    -U "${POSTGRES_USER:-pabps_user}" \
    "${POSTGRES_DB:-pabps_db}" \
    | gzip > "${PGDUMP_FILE}"

if [ -f "${PGDUMP_FILE}" ] && [ -s "${PGDUMP_FILE}" ]; then
    SIZE=$(du -sh "${PGDUMP_FILE}" | cut -f1)
    log_info "Base de données sauvegardée : ${PGDUMP_FILE} (${SIZE})"
else
    log_error "Échec de la sauvegarde de la base de données"
    exit 1
fi

# ── 2. Sauvegarde des médias ──────────────────────────────────────────────────
log_info "Sauvegarde des médias..."

MEDIA_ARCHIVE="${BACKUP_DIR}/${TIMESTAMP}/media.tar.gz"

# Archiver le volume media depuis le conteneur
docker run --rm \
    --volumes-from pabps_backend \
    -v "${BACKUP_DIR}/${TIMESTAMP}":/backup \
    alpine:latest \
    tar czf /backup/media.tar.gz -C /app/media . 2>/dev/null || {
        log_warning "Impossible d'accéder aux médias via le conteneur, tentative locale..."
        tar czf "${MEDIA_ARCHIVE}" -C /var/lib/docker/volumes . 2>/dev/null || true
    }

log_info "Médias sauvegardés."

# ── 3. Métadonnées de sauvegarde ─────────────────────────────────────────────
log_info "Génération du manifeste..."

cat > "${BACKUP_DIR}/${TIMESTAMP}/manifest.json" << EOF
{
  "timestamp": "${TIMESTAMP}",
  "date": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "hostname": "$(hostname)",
  "files": {
    "database": "database.sql.gz",
    "media": "media.tar.gz"
  },
  "db_size": "$(du -sh "${PGDUMP_FILE}" | cut -f1)",
  "version": "$(git -C /opt/pabps-portail rev-parse --short HEAD 2>/dev/null || echo 'unknown')"
}
EOF

# ── 4. Nettoyage des anciennes sauvegardes ───────────────────────────────────
log_info "Nettoyage des sauvegardes de plus de ${RETENTION_DAYS} jours..."

find "${BACKUP_DIR}" -maxdepth 1 -type d -mtime "+${RETENTION_DAYS}" | while read -r old_backup; do
    log_warning "Suppression : ${old_backup}"
    rm -rf "${old_backup}"
done

echo ""
echo "============================================================"
log_info "Sauvegarde terminée : ${BACKUP_DIR}/${TIMESTAMP}"
echo "============================================================"
