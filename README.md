# MathGraph - Frontend

MathGraph est une application web interactive et collaborative permettant d'explorer visuellement l'univers mathématique. Elle représente les théorèmes, lemmes, axiomes et concepts sous forme d'un graphe 3D interactif, révélant ainsi les connexions et implications entre les différentes branches des mathématiques.

Ce dépôt contient le code source de l'interface utilisateur (Frontend).

## Fonctionnalités Principales

* **Visualisation 3D Interactive :** Exploration fluide du graphe des concepts mathématiques grâce à un moteur 3D performant (Three.js / React Three Fiber).
* **Édition de formules (LaTeX) :** Éditeur Markdown avec prévisualisation LaTeX en temps réel grâce à KaTeX.
* **Encyclopédie Collaborative :** * Ajout et modification de concepts, théorèmes, relations, sources et tags.
    * Historique complet des versions avec comparaison des différences (diff-view).
    * Système de restauration (Rollback) en cas d'erreur.
* **Espace Communautaire :** Système d'authentification (JWT), profils utilisateurs, gestion des favoris et système de commentaires par champ.
* **Panneau d'Administration :** Interface dédiée aux administrateurs/modérateurs pour gérer les utilisateurs, surveiller les contenus et ajuster les paramètres globaux.
* **Recherche & Filtrage :** Barre de recherche avancée et filtres par type (Axiome, Théorème, Lemme, etc.).
* **Mode Sombre / Clair :** Interface utilisateur adaptative avec Material-UI.

## Stack Technique

Ce projet utilise des technologies modernes axées sur la performance et le typage strict :

* **Cœur :** React 19, TypeScript (Mode Strict)
* **Build Tool :** Vite
* **3D & Rendu :** Three.js, React Three Fiber, React Three Drei
* **UI & Animations :** Material-UI (MUI v7), Emotion, Framer Motion, GSAP
* **Édition & Mathématiques :** React Markdown, remark-math, rehype-katex et rehype-sanitize
* **Data Fetching & State :** @tanstack/react-query, Zustand
* **Routage :** React Router DOM v7
* **Tests :** Vitest, React Testing Library, jsdom
* **Qualité de code :** ESLint v9, Prettier, lint-staged, lefthook

## 🚀 Installation et Lancement en Local

### Prérequis
* **Node.js** : version `>=22.22.1` (voir `package.json`).
* **npm** : version fournie avec Node.js.

### Étapes

1. **Cloner le dépôt :**
   ```bash
   git clone https://github.com/Skyl9/MathsGraphFrontend.git
   cd MathsGraphFrontend
   ```
2. **Installer les dépendances :**

   ```bash
   npm install
   ```
3. **Configurer les variables d'environnement :**

Créez un fichier ```.env``` à la racine du projet en vous basant sur le modèle suivant :

   ```env
   VITE_BACKEND_LINK=http://localhost:8000
   ```
4. **Lancer le serveur de développement :**

   ```bash
   npm start
   ```
L'application sera accessible sur `http://localhost:3000` (port configuré dans `vite.config.ts`).

### Production sur Railway

Le service `MathsGraphFrontend` est relié à ce dépôt et construit l'image avec son `Dockerfile`. Railway sert le frontend sur le port `8080`. La variable `VITE_BACKEND_LINK` est injectée au démarrage du conteneur par `env.sh`; elle doit pointer vers le service API Railway. Le guide backend contient la cartographie de l'environnement et les consignes de lancement local.

### 5. Exécuter les tests et le Linter

```Bash
npm run test:partition       # Vérifie la partition Vitest (exhaustive, sans doublon)
npm run test:unit            # Suites unitaires (unit-node + unit-dom)
npm run test:integration     # Suite d'intégration (pages, App, Scene)
npm run test -- --coverage   # Suite complète avec couverture V8 et seuils globaux
npm run lint                 # Lance ESLint
npm run check-types          # Vérifie le typage (tsc --noEmit)
```

### 6. Tests navigateur E2E (opt-in, infrastructure éphémère)

La suite Playwright (`e2e/`) est volontairement **opt-in** (non obligatoire sur chaque PR). Elle refuse toute cible `railway.app` et journalise les deux révisions testées (`frontend` et `backend`).

- **En local** : démarrer une base PostgreSQL + Redis temporaires, l'API locale (`http://127.0.0.1:8001` avec `BACKEND_CORS_ORIGINS='["http://127.0.0.1:4173"]'`) et le build frontend (`vite preview --port 4173` avec `dist/env-config.js`), puis exécuter :
```Bash
E2E_ADMIN_USERNAME=e2e_admin E2E_ADMIN_PASSWORD=... \
E2E_USER_USERNAME=e2e_user E2E_USER_PASSWORD=... \
npm run test:e2e
```
- **En CI** : déclenchement manuel via le workflow `.github/workflows/e2e.yml` (`workflow_dispatch`, paramètre `backend_ref`, permission minimale `contents: read`).

# 🐳 Déploiement avec Docker
Le projet inclut un Dockerfile optimisé (Multi-stage build) pour compiler l'application avec Node.js et la servir via Nginx.

1. Construire l'image Docker :

```Bash
docker build -t mathgraph-frontend .
```
2. Lancer le conteneur :
```Bash
docker run -e VITE_BACKEND_LINK=https://mathsgraph-production.up.railway.app -p 8080:8080 -d mathgraph-frontend
```
# 🤝 Contribuer

Les contributions sont les bienvenues ! Pour proposer une amélioration :

1. Vérifiez la page "Contribuer" (/contribution) sur le site pour connaître les bonnes pratiques.

2. Forkez le projet.

3. Créez une branche pour votre fonctionnalité (git checkout -b feature/ma-nouvelle-fonctionnalite).

4. Commitez vos changements (git commit -m 'Ajout d'une nouvelle fonctionnalité').

5. Poussez vers la branche (git push origin feature/ma-nouvelle-fonctionnalite).

6. Ouvrez une Pull Request.

En cas de bug rencontré, n'hésitez pas à ouvrir une Issue sur ce dépôt !
