# Cartographie des ports — Serveur partagé

## Ports déjà occupés (ne pas modifier)

| Port | Service | Conteneur |
|------|---------|-----------|
| 80   | ERPNext (HTTP) | `frappe_docker-frontend-1` |
| 8000 | Python local | process hôte |
| 8001 | Process existant | hôte |
| 8051 | Portainer (HTTP) | `portainer` |
| 8080 | Nginx hôte | process hôte |
| 9051 | Portainer | `portainer` |
| 9443 | Portainer (HTTPS) | `portainer` |

## Ports attribués à PABPS

| Port hôte | Port conteneur | Service | URL |
|-----------|---------------|---------|-----|
| **8088** | 80 | Nginx PABPS (HTTP) | http://localhost:8088 |
| **8448** | 443 | Nginx PABPS (HTTPS) | https://localhost:8448 |
| **9002** | 9001 | Console MinIO PABPS | http://localhost:9002 |
| interne | 8000 | Backend Django | via Nginx uniquement |
| interne | 3000 | Frontend Next.js | via Nginx uniquement |
| interne | 5432 | PostgreSQL PABPS | réseau Docker interne |
| interne | 6379 | Redis PABPS | réseau Docker interne |

## Réseau Docker

- Réseau PABPS : `pabps_network` (bridge isolé)
- Réseau ERPNext : `frappe_docker_default` (séparé, pas d'interférence)
- Réseau Portainer : `docker_default` (séparé)

## Commandes utiles

```bash
# Démarrer PABPS sans toucher à ERPNext
cd /opt/projet-pabps
docker compose up -d

# Vérifier que les ports PABPS sont bien actifs
curl http://localhost:8088/api/v1/health/

# Accéder au CMS
# http://localhost:8088/cms/

# Consulter les logs PABPS uniquement
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx
```
