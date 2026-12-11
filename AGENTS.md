# AGENTS.md — MathGraph Frontend (React 19 + Vite)

Référence multi-agents et guide opérationnel canonique pour le dépôt `maths_graph_typescript`.

<!-- CANONICAL:START:commandes -->
<!-- ⚠️ BLOC AUTO-GÉNÉRÉ DEPUIS .agents/instructions/commandes.md - NE PAS MODIFIER MANUELLEMENT -->

## Commandes Canoniques & Cycle de Vie

Toutes les opérations frontend nécessitent **Node.js `>=22.22.1`** et `npm`.

### Installation & Développement Local
```bash
cp -n .env.example .env         # VITE_BACKEND_LINK=http://localhost:8000
npm ci                          # installation propre depuis package-lock.json
npm start                       # serveur Vite sur http://localhost:3000
```

### Build, Tests & Qualité (Parcimonie)
Pour une modification locale, cibler d'abord le fichier de test ou le contrôle concerné :
```bash
npx vitest run src/services/api.test.ts
npm run test                    # suite Vitest complète (non-watch)
npm run lint                    # ESLint v9 sur **/*.{ts,tsx}
npm run check-types             # tsc --noEmit
npm run build                   # tsc && vite build
```

### Porte de Vérification Canonique (`scripts/verify.mjs`)
```bash
npm run verify                  # chaîne complète : drift, lint, check-types, test
npm run verify -- --fix         # resynchronise les instructions avant contrôle
npm run verify -- --no-tests    # contrôles statiques rapides (sans Vitest)
npm run verify -- --step <nom>  # exécute une étape ciblée (drift|lint|check-types|test)
```

### Synchronisation des Instructions Agents
```bash
node scripts/sync_agent_instructions.mjs --check  # vérifie l'absence de dérive (fail-fast)
node scripts/sync_agent_instructions.mjs          # régénère AGENTS.md, CLAUDE.md, GEMINI.md
```

### Production Railway
Le service Railway `MathsGraphFrontend` (projet `abundant-clarity`, environnement `production`) déploie depuis `master` via `Dockerfile` (Nginx port `8080`, `env.sh` → `/env-config.js`).
```bash
curl -i https://mathsgraphfrontend-production.up.railway.app/env-config.js
```
<!-- CANONICAL:END:commandes -->

<!-- CANONICAL:START:regles_ingenierie -->
<!-- ⚠️ BLOC AUTO-GÉNÉRÉ DEPUIS .agents/instructions/regles_ingenierie.md - NE PAS MODIFIER MANUELLEMENT -->

## Règles d'Ingénierie & Conventions Non Négociables

### 1. Langue de Communication
Toutes les synthèses, explications, documentations et propositions de commits adressées à l'utilisateur sont rédigées en **français**.

### 2. Typage Strict TypeScript
- Mode strict activé (`tsconfig.json`). Éviter le type `any` (alerte ESLint `@typescript-eslint/no-explicit-any`).
- Centraliser les contrats API dans `src/types/ApiTypes/` et les maintenir alignés avec les schémas Pydantic de `../mathgraph_backend/`.

### 3. Hooks Génériques & Formulaires
- Ne pas dupliquer de hooks CRUD par entité : réutiliser `src/hooks/generic/useEntityData.ts` (optimistic UI + rollback) et `src/hooks/generic/useEntityEdit.ts`.
- Pour ajouter ou modifier une entité éditable, mettre à jour `ENTITY_CONFIG`, `FIELDS_GENERATOR_MAP` et `src/constants/editableFields.ts`.

### 4. Sécurité (XSS, Auth & Configuration Runtime)
- **XSS** : toute chaîne HTML ou LaTeX rendue via `dangerouslySetInnerHTML` DOIT passer par `DOMPurify.sanitize()`. Le pipeline Markdown/LaTeX utilise `react-markdown` + `remark-math` + `rehype-katex` + `rehype-sanitize`.
- **Authentification** : les requêtes de `src/services/api.ts` envoient `credentials: "include"` pour transmettre le cookie de session `access_token` (`samesite="none"`, `secure=True`) et vérifient la session via `GET /me`. Ne pas stocker de secrets sensibles en clair dans le code.
- **Variables d'environnement** : préfixe `VITE_` obligatoire. En production Docker/Nginx, `VITE_BACKEND_LINK` est injecté au **runtime** par `env.sh` via `window.__RUNTIME_CONFIG__` (lu en priorité dans `src/services/api.ts` avant `import.meta.env.VITE_BACKEND_LINK`).

### 5. Respect du Design System (`DESIGN.md`)
- Utiliser exclusivement les jetons du thème MUI v7 définis dans `src/theme.ts` (`palette`, `glassmorphism`, `gradients`, `typography`, `spacing`) plutôt que des couleurs codées en dur.

### 6. Discipline Git (Zéro Commit Autonome)
L'agent ne doit **JAMAIS** exécuter `git commit` ou `git push` sans accord explicite préalable de l'utilisateur. En fin de tâche modifiant l'arbre Git, appliquer le skill `proposer-commits` (Conventional Commits v1.0.0 en français, fichiers ciblés, sans `git add .`).

### 7. Parcimonie & Isolation `Portfolio_Obsidian`
- Lire directement les fichiers concernés (`src/services/api.ts`, `src/theme.ts`, `../mathgraph_backend/app/api/routes/`) avant toute hypothèse.
- En itération, lancer d'abord le test ou lint ciblé ; exécuter `npm run verify` avant de proposer le commit final.
- Ne jamais écrire dans `Portfolio_Obsidian/` ; le suivi des tickets se fait dans `../mathgraph_obsidian/`.
<!-- CANONICAL:END:regles_ingenierie -->

<!-- CANONICAL:START:architecture_points_cles -->
<!-- ⚠️ BLOC AUTO-GÉNÉRÉ DEPUIS .agents/instructions/architecture_points_cles.md - NE PAS MODIFIER MANUELLEMENT -->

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
<!-- CANONICAL:END:architecture_points_cles -->

<!-- CANONICAL:START:catalogue_skills -->
<!-- ⚠️ BLOC AUTO-GÉNÉRÉ DEPUIS .agents/instructions/catalogue_skills.md - NE PAS MODIFIER MANUELLEMENT -->

## Compétences du Dépôt (`.agents/skills/`)

Consulter le `SKILL.md` correspondant avant d'exécuter la tâche associée.

### Gouvernance, Git & Suivi
- `.agents/skills/proposer-commits/SKILL.md` — découpage atomique et propositions Conventional Commits v1.0.0 en français (zéro commit autonome).
- `.agents/skills/obsidian-vault/SKILL.md` — gestion du Kanban `../mathgraph_obsidian/Avancement du projet.md` et des tickets.
- `.agents/skills/contrat-api-railway/SKILL.md` — synchronisation du contrat Front ↔ Back (`api.ts` / `ApiTypes`) et checklist déploiement Railway.

### Développement, Tests & Audit Frontend
- `.agents/skills/generate-frontend-tests/SKILL.md` — génération de tests Vitest / React Testing Library.
- `.agents/skills/proactive-type-sync/SKILL.md` — alignement des types TypeScript avec les schémas Pydantic backend.
- `.agents/skills/refactor-component-size/SKILL.md` — découpage de composants React volumineux.
- `.agents/skills/planifier-modifications/SKILL.md` — planification de changements frontend.
- `.agents/skills/audit/` & `.agents/skills/full-audit-kanban/SKILL.md` — audits qualité frontend.
- `.agents/skills/generate-obsidian-tickets/SKILL.md`, `.agents/skills/generate-user-stories/SKILL.md`, `.agents/skills/suggest-skills/SKILL.md`, `.agents/skills/update-all-skills/SKILL.md`.
<!-- CANONICAL:END:catalogue_skills -->
