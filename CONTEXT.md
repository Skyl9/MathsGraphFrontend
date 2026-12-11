# CONTEXT.md — MathGraph Frontend

Document de référence technique exhaustif sur l'état réel, l'architecture cible et les chantiers d'optimisation de `maths_graph_typescript` (complète `PROJECT_SYNTHESIS.md` et `../mathgraph_backend/CONTEXT.md`).

---

## Architecture Réelle, Performance Bundle & Sécurité Runtime

- **Stack & Patterns applicatifs** : Node.js `>=22.22.1`, React 19, TypeScript strict (zéro `any`), Vite 8, `react-router-dom` v7. Rendu 3D via Three.js, `@react-three/fiber`, `@react-three/drei` et `@react-three/postprocessing`. Design System centralisé dans `src/theme.ts` (MUI v7, modes sombre/clair, *glassmorphism*). État serveur géré par `@tanstack/react-query` encapsulé dans les hooks génériques `useEntityData` (UI optimiste + *rollback*) et `useEntityEdit`, complété par `zustand` (`src/stores/`) pour l'état client.
- **Double visualisation 3D globale + 2D locale** :
  - **Graphe 3D global & Frise chronologique** (`src/scene/Scene.tsx`) : exploration macroscopique des domaines, de la hiérarchie logique et de l'évolution historique. Le moteur WebGL 3D est mis en pause (`frameloop="demand"` ou démontage) lors du passage en lecture/édition 2D plein écran.
  - **Vue 2D locale centrée concept** : sous-graphe orienté stratifié (*prérequis entrants → concept focal → conséquences sortantes* sur 1 à 2 sauts, ~5 à 40 nœuds) calculé **à la volée côté client** en TypeScript (algorithme DAG stratifié type Sugiyama/Dagre, rendu SVG/HTML haute lisibilité avec badges LaTeX/Lean, 0 Mo de RAM backend).
  - **Zéro recalcul manuel** : le graphe est toujours recalculé automatiquement côté backend en conséquence des mises à jour de concepts/relations (retrait de `recalculateGraph` du flux UI courant).
- **Rendu mathématique sécurisé & Client API** : pipeline `react-markdown` + `remark-math` + `rehype-katex` + `rehype-sanitize` et désinfection `DOMPurify.sanitize()` obligatoire avant tout rendu HTML. Client unique `src/services/api.ts` résolvant `window.__RUNTIME_CONFIG__?.VITE_BACKEND_LINK` en priorité (`credentials: "include"`, timeout `10 s`, notification de requête longue > 3 s, enveloppe `ApiResponse<T>`).
- **Pilotage des agents MCP & Zéro IA embarquée** : aucune IA ni chatbot interne dans le frontend. L'interface de profil gère la création/révocation des jetons MCP (`McpAgentToken`) et le réglage du mode de publication (`manual_review` vs `auto_publish`), ainsi que la boîte de revue des brouillons (`concept_drafts`) soumis par un agent en mode `manual_review`.

## Déploiement Railway & Chantiers d'Optimisation Ciblés
- **Hébergement 100 % Railway** (`abundant-clarity` / `production`, service `MathsGraphFrontend`) : conteneur multi-stage Node 22 → `nginx:alpine` (port `8080`, ~25 Mo RAM) exécutant `/docker-entrypoint.d/40-env.sh` au démarrage pour générer `/env-config.js` (`Cache-Control: no-store`).
- **Découpage du bundle Vite/Rollup & Sobriété GPU** :
  - Corriger `manualChunks` dans `vite.config.ts` (matcher strictement `/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//` pour éviter que `@react-three/*`, `react-markdown` ou `react-hook-form` ne gonflent le chunk `vendor` initial).
  - Charger paresseusement (`React.lazy`) la scène 3D et l'éditeur mathématique/diff, remplacer les imports dynamiques `gsap` instanciés par nœud par une interpolation vectorisée dans `useFrame` (en gardant Framer Motion pour l'UI 2D), et suspendre la boucle WebGL hors vue 3D.
- **Durcissement Nginx (`nginx.conf` + `env.sh`)** :
  - Activer `gzip` sur les assets texte/JS/CSS/JSON.
  - Porter sur Nginx les en-têtes de sécurité documentaires (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
  - Retirer le bloc `@prerender` cassé (sans jeton `Prerender.io` valide) qui met en échec les robots d'indexation et aperçus de liens.
- **Synchronisation stricte des types (`src/types/ApiTypes/`)** : aligner les contrats TypeScript sur les schémas OpenAPI backend (`openapi-typescript` : correction de `User.id` en `UUID` `string`, réponse typée de `POST /drafts/{id}/publish`, nettoyage des attributs utilisateur redondants dans les payloads de mutation).
- **Porte de qualité canonique** : `npm run verify` (dérive des instructions `.agents/instructions/`, ESLint v9, `tsc --noEmit`, suite Vitest).
