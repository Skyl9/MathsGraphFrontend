## Points Clés d'Architecture Technique

- **SPA React 19 + Vite + TypeScript** : point d'entrée `index.html` (charge `/env-config.js` avant `/src/index.tsx`), routage via `react-router-dom` v7.
- **Graphe 3D Interactif** : Three.js orchestré par `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` et animations caméra GSAP (`src/scene/` et composants 3D instanciés).
- **État & Données** : `@tanstack/react-query` pour le cache serveur et les mutations optimistes (`useEntityData`), `zustand` pour l'état client (`src/stores/`).
- **Client API Centralisé (`src/services/api.ts`)** :
  - Résout `BASE_URL` via `window.__RUNTIME_CONFIG__?.VITE_BACKEND_LINK || import.meta.env.VITE_BACKEND_LINK || "http://localhost:8000"`.
  - Timeout 10 s (`AbortController`), toast de chargement long après 3 s sur les mutations, gestion unifiée de `ApiResponse<T>` / `ApiError`, journalisation via `src/services/logger.ts`.
- **Déploiement Production (Docker + Nginx sur Railway)** :
  - `Dockerfile` multi-stage (build Node 22 → `nginx:alpine` port `8080`).
  - `env.sh` (`/docker-entrypoint.d/40-env.sh`) génère `/usr/share/nginx/html/env-config.js` au démarrage du conteneur ; `nginx.conf` désactive le cache sur `/env-config.js` et `/index.html`, et applique le fallback SPA.
- **Adaptateurs d'Instructions Unifiés** : `.agents/instructions/*.md` est la source unique projetée dans `AGENTS.md`, `CLAUDE.md` et `GEMINI.md` par `scripts/sync_agent_instructions.mjs`.
