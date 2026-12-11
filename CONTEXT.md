# CONTEXT.md — MathGraph Frontend

Document de référence technique sur l'état réel du frontend `maths_graph_typescript` (complète `PROJECT_SYNTHESIS.md`).

## Stack & Outillage
- **Runtime & Build** : Node.js `>=22.22.1`, React 19, TypeScript (mode strict), Vite 8.
- **3D** : Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, GSAP.
- **UI & i18n** : Material-UI v7 (`@mui/material`, `@mui/x-charts`, `@mui/x-data-grid`), Framer Motion, `i18next`.
- **Mathématiques** : `react-markdown`, `remark-math`, `rehype-katex`, `rehype-sanitize`, `katex`, `dompurify`.
- **Data & État** : `@tanstack/react-query`, `zustand`, `react-hook-form` + `zod`.
- **Qualité & Tests** : Vitest (`jsdom`, Testing Library), ESLint v9, Prettier, `lefthook`.

## Cartographie du Code (`src/`)
- `src/services/api.ts` : client HTTP unique (`nodeApi`, `draftApi`), résolution de `BASE_URL` depuis `window.__RUNTIME_CONFIG__?.VITE_BACKEND_LINK` puis `import.meta.env.VITE_BACKEND_LINK`, `credentials: "include"`, timeout 10 s, toast de chargement long > 3 s.
- `src/hooks/generic/` : `useEntityData.ts` et `useEntityEdit.ts` (patterns génériques CRUD + optimistic UI).
- `src/scene/` : scène 3D, clusters, caméra, arêtes/nœuds instanciés.
- `src/stores/` : état global Zustand (`useGraphStore`, `useUIStore`, etc.).
- `src/theme.ts` : source unique du thème MUI v7 (modes sombre/clair, `glassmorphism`, `gradients`, styles globaux KaTeX/MathJax et focus clavier).
- `src/types/ApiTypes/` : contrats TypeScript alignés sur l'API `mathgraph_backend`.

## Déploiement Production (Railway)
- **Projet Railway** : `abundant-clarity` (environnement `production`).
- **Service** : `MathsGraphFrontend` (`https://mathsgraphfrontend-production.up.railway.app`), build multi-stage via `Dockerfile` (Nginx sur le port `8080`).
- **Configuration runtime** : `env.sh` (`/docker-entrypoint.d/40-env.sh`) génère `/env-config.js` au démarrage du conteneur avec `VITE_BACKEND_LINK=https://mathsgraph-production.up.railway.app`. `nginx.conf` interdit tout cache sur `/env-config.js` et `/index.html`.
- **Domaine historique** : `mathsgraph.com` pointe encore vers un ancien serveur Nginx/Ubuntu et n'est pas relié à Railway.
