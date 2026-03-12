# =============================================================================
# PABPS Backend — Dockerfile multi-stage
# Python 3.12 + Django + Wagtail + Gunicorn
# =============================================================================

# --- Base image -----------------------------------------------------------
FROM python:3.12-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Dépendances système
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    libffi-dev \
    libssl-dev \
    libjpeg-dev \
    libpng-dev \
    libwebp-dev \
    libgif-dev \
    zlib1g-dev \
    curl \
    gettext \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# --- Dépendances Python ---------------------------------------------------
FROM base AS deps

COPY requirements/ ./requirements/
RUN pip install --upgrade pip && \
    pip install -r requirements/base.txt

# --- Stage développement --------------------------------------------------
FROM deps AS development

RUN pip install -r requirements/development.txt

COPY . .
RUN chmod +x entrypoint.sh

EXPOSE 8000
ENTRYPOINT ["./entrypoint.sh"]
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2", "--reload", "--log-level", "debug"]

# --- Stage build (production) ---------------------------------------------
FROM deps AS builder

COPY requirements/production.txt ./requirements/production.txt
RUN pip install -r requirements/production.txt

COPY . .

# Collecter les fichiers statiques
RUN python manage.py collectstatic --noinput --settings=config.settings.production || true

# --- Stage production -----------------------------------------------------
FROM python:3.12-slim AS production

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    libjpeg62-turbo \
    libpng16-16 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Utilisateur non-root pour la sécurité
RUN groupadd --gid 1001 pabps && \
    useradd --uid 1001 --gid pabps --shell /bin/bash --create-home pabps

WORKDIR /app

# Copier les dépendances installées depuis builder
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

# Copier le code de l'application
COPY --chown=pabps:pabps . .
RUN chmod +x entrypoint.sh

# Copier les fichiers statiques collectés
COPY --from=builder --chown=pabps:pabps /app/staticfiles ./staticfiles

USER pabps

EXPOSE 8000
ENTRYPOINT ["./entrypoint.sh"]
CMD ["gunicorn", "config.wsgi:application", \
     "--bind", "0.0.0.0:8000", \
     "--workers", "4", \
     "--worker-class", "gthread", \
     "--threads", "2", \
     "--timeout", "60", \
     "--max-requests", "1000", \
     "--max-requests-jitter", "100", \
     "--log-level", "info", \
     "--access-logfile", "-", \
     "--error-logfile", "-"]
