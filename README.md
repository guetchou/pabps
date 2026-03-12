# PABPS — Portail Institutionnel

**Port Autonome de Brazzaville et Ports Secondaires**
Portail institutionnel officiel — République du Congo

---

## Architecture

```
pabps-portail/
├── backend/          # Django 5 + Wagtail 6 (CMS headless) + DRF
├── frontend/         # Next.js 14 TypeScript (App Router)
├── nginx/            # Reverse proxy
├── scripts/          # Sauvegarde, maintenance
├── .github/          # CI/CD GitHub Actions
├── docker-compose.yml
└── .env.example
```

**Stack :**
| Composant | Technologie |
|-----------|-------------|
| CMS/API   | Django 5.1 + Wagtail 6.3 + DRF |
| Frontend  | Next.js 14 + TypeScript + Tailwind CSS |
| Base de données | PostgreSQL 16 |
| Cache / Queues | Redis 7 |
| Stockage médias | MinIO (S3-compatible) |
| Proxy | Nginx 1.25 |
| Conteneurs | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## Démarrage rapide

### Prérequis

- Docker >= 24.0
- Docker Compose >= 2.20
- Git

### Installation locale

```bash
# 1. Cloner le dépôt
git clone https://github.com/votre-org/pabps-portail.git
cd pabps-portail

# 2. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos valeurs (au minimum : mots de passe)

# 3. Démarrer tous les services
docker compose up -d

# 4. Vérifier que tout fonctionne
docker compose ps
curl http://localhost/api/v1/health/
```

### Accès

| Service | URL | Description |
|---------|-----|-------------|
| Portail public | http://localhost | Site public Next.js |
| API REST | http://localhost/api/v1/ | API DRF |
| CMS Wagtail | http://localhost/cms/ | Back-office éditorial |
| MinIO Console | http://localhost:9001 | Gestionnaire de fichiers |

### Créer le superutilisateur CMS

```bash
docker compose exec backend python manage.py createsuperuser
```

---

## Structure de l'API

### Endpoints principaux (`/api/v1/`)

| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/health/` | Santé du service |
| GET | `/config/` | Configuration + navigation |
| GET | `/home/` | Données page d'accueil |
| GET | `/actualites/` | Liste actualités (paginé) |
| GET | `/actualites/{slug}/` | Détail article |
| GET | `/publications/` | Liste publications |
| GET | `/publications/{slug}/` | Détail publication |
| GET | `/documents/` | Centre documentaire (filtrable) |
| GET | `/documents/categories/` | Catégories documentaires |
| GET | `/sites-portuaires/` | Liste sites portuaires |
| GET | `/sites-portuaires/{slug}/` | Détail site |
| GET | `/services/` | Liste services |
| GET | `/barremes/` | Barèmes et tarifs |
| GET | `/textes-officiels/` | Textes officiels |
| GET | `/appels-offres/` | Appels d'offres |
| GET | `/contact/` | Coordonnées |
| POST | `/contact/submit/` | Soumettre formulaire de contact |
| GET | `/faq/` | FAQ |
| GET | `/recherche/?q=...` | Recherche globale |
| GET | `/gouvernance/` | Page gouvernance |
| GET | `/organisation/` | Organigramme |

---

## Back-office éditorial (Wagtail CMS)

### Arborescence des pages

```
Accueil (HomePage)
├── Le PABPS (StandardPage)
├── Gouvernance (GovernancePage)
├── Organisation (OrganisationPage)
├── Sites portuaires (PortSiteIndexPage)
│   ├── Port de Brazzaville (PortSitePage)
│   ├── Port de Ouesso (PortSitePage)
│   └── ...
├── Prestations (ServiceIndexPage)
│   ├── Manutention (ServicePage)
│   └── ...
├── Barèmes (TariffPage)
├── Textes officiels (OfficialTextIndexPage)
│   └── Décret n° 2024-001 (OfficialTextPage)
├── Publications (PublicationIndexPage)
│   └── Rapport Annuel 2023 (PublicationPage)
├── Actualités (NewsIndexPage)
│   └── Article... (NewsPage)
├── Appels d'offres (TenderIndexPage)
│   └── DAO-2024-001 (TenderPage)
├── Documents (DocumentIndexPage)
├── Contact (ContactPage)
├── FAQ (FAQPage)
├── Mentions légales (StandardPage)
└── Politique de confidentialité (StandardPage)
```

### Rôles utilisateurs CMS

| Rôle | Permissions |
|------|-------------|
| Administrateur | Accès complet, gestion utilisateurs, paramètres |
| Éditeur | Créer/modifier/publier pages et contenus |
| Modérateur | Créer/modifier, soumettre pour validation |
| Lecteur | Lecture seule du back-office |

---

## Développement

### Backend seul (sans Docker)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements/development.txt

export DJANGO_SETTINGS_MODULE=config.settings.development
export DATABASE_URL=postgresql://user:pass@localhost/pabps_db
export DJANGO_SECRET_KEY=dev-secret-key

python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend seul (sans Docker)

```bash
cd frontend
npm install
cp .env.example .env.local
# Configurer NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
```

### Lancer les tests

```bash
# Backend
cd backend && python -m pytest

# Frontend
cd frontend && npm run test
```

### Lancer le linter

```bash
# Backend
cd backend && ruff check . && black --check .

# Frontend
cd frontend && npm run lint && npm run type-check
```

---

## Déploiement production

### 1. Préparer le serveur

```bash
# Sur le serveur de production
git clone https://github.com/votre-org/pabps-portail.git /opt/pabps-portail
cd /opt/pabps-portail
cp .env.example .env
# Remplir toutes les variables avec des valeurs sécurisées
```

### 2. Configurer SSL

```bash
# Placer les certificats dans nginx/ssl/
# fullchain.pem + privkey.pem
# Décommenter les blocs SSL dans nginx/conf.d/pabps.conf
```

### 3. Déployer

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py collectstatic --noinput
```

### 4. Automatisation CI/CD

Configurer les secrets GitHub :
- `PROD_SERVER_HOST` : IP/domaine du serveur
- `PROD_SERVER_USER` : utilisateur SSH
- `PROD_SSH_PRIVATE_KEY` : clé privée SSH
- `PROD_SERVER_PORT` : port SSH (défaut : 22)

---

## Sauvegarde

```bash
# Sauvegarde manuelle
./scripts/backup.sh

# Cron automatique (dans crontab du serveur)
0 2 * * * /opt/pabps-portail/scripts/backup.sh >> /var/log/pabps-backup.log 2>&1
```

---

## Roadmap

### Phase 1 — Portail institutionnel (actuelle)
- Site institutionnel complet avec CMS
- Centre documentaire avec filtres
- Actualités, publications, textes officiels
- Appels d'offres
- Formulaire de contact sécurisé
- SEO, accessibilité AA, sitemap

### Phase 2 — Services enrichis
- Espace partenaires sécurisé
- Formulaires avancés de demande d'information
- Suivi de demandes en ligne
- Moteur de recherche amélioré (Elasticsearch)
- Notifications email automatiques

### Phase 3 — Portail de services portuaires
- Dépôt de documents en ligne
- Intégrations systèmes métier
- Tableau de bord analytique
- Application mobile
- API ouverte pour partenaires

---

## Contacts techniques

Pour toute question technique sur ce projet :
- Email : dsi@pabps.cg
- Documentation : `/docs/` (à créer)

---

*PABPS — Port Autonome de Brazzaville et Ports Secondaires*
*République du Congo — Établissement public stratégique*
