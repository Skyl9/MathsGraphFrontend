---
name: contrat-api-railway
description: Vérifie la synchronisation du contrat d'interface Front ↔ Back (api.ts, ApiTypes, cookies, env-config.js) et la checklist de déploiement Railway (CORS, ports, healthchecks). Use when modifying API calls, TypeScript API types, env.sh, nginx.conf, Dockerfile, or troubleshooting production on Railway.
---

# Contrat d'Interface Front ↔ Back & Checklist Railway

Ce skill garantit que toute évolution d'API ou de déploiement reste alignée entre `maths_graph_typescript` et `mathgraph_backend` en local et sur Railway.

## 1. Synchronisation du Contrat Front ↔ Back
Pour tout appel API ajouté ou modifié dans `src/services/api.ts` :
1. **Concordance exacte des chemins (`redirect_slashes=False`)** : vérifier le chemin exact (avec ou sans `/` final) dans `../mathgraph_backend/app/api/routes/`.
2. **Types alignés** : synchroniser `src/types/ApiTypes/` avec `../mathgraph_backend/app/schemas/`.
3. **Enveloppe `ApiResponse<T>`** : `request<T>` attend `{ success, data, error, meta }` (sauf `/token`).
4. **Cookies & Auth** : conserver `credentials: "include"` sur tous les appels nécessitant la session (`access_token`).

## 2. Checklist Déploiement Railway (`abundant-clarity` / `production`)
- **Frontend (`MathsGraphFrontend`)** :
  - Construit via `Dockerfile` (Nginx sur le port `8080`).
  - `env.sh` génère `/env-config.js` au démarrage du conteneur avec `VITE_BACKEND_LINK` (sans `/` final).
  - `nginx.conf` sert `/env-config.js` et `/index.html` avec `Cache-Control: no-store, no-cache, must-revalidate`.
- **Backend (`MathsGraph`)** :
  - Écoute sur `--host 0.0.0.0 --port ${PORT:-8000} --workers 1`.
  - `BACKEND_CORS_ORIGINS` inclut l'origine exacte du frontend (`https://mathsgraphfrontend-production.up.railway.app`).
- **Vérification post-déploiement** :
  ```bash
  curl -i https://mathsgraphfrontend-production.up.railway.app/env-config.js
  curl -i https://mathsgraph-production.up.railway.app/health
  curl -i https://mathsgraph-production.up.railway.app/db-health
  ```
