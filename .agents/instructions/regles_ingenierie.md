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

### 7. Parcimonie & Suivi Obsidian
- Lire directement les fichiers concernés (`src/services/api.ts`, `src/theme.ts`, `../mathgraph_backend/app/api/routes/`) avant toute hypothèse.
- En itération, lancer d'abord le test ou lint ciblé ; exécuter `npm run verify` avant de proposer le commit final.
- Le suivi des tickets se fait exclusivement dans `../mathgraph_obsidian/` (ouvrir la session à la racine `MathGraph/` pour le skill `mathgraph-obsidian`).
