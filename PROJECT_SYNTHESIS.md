# Synthèse du Projet : MathGraph - Frontend

## 🎯 Vue d'ensemble et Objectifs
**MathGraph** est une application web interactive et collaborative permettant d'explorer visuellement l'univers mathématique. Elle représente les théorèmes, lemmes, axiomes et concepts sous forme d'un graphe 3D interactif. L'objectif principal est de révéler les connexions et implications entre les différentes branches des mathématiques, tout en offrant une encyclopédie collaborative où les utilisateurs peuvent contribuer, modifier et discuter.

## 🛠 Stack Technique

- **Cœur & Langage :** React 19 avec TypeScript (Typage strict activé).
- **Build Tool & Bundler :** Vite (remplacement récent de Create React App).
- **Moteur 3D :** Three.js orchestré via `@react-three/fiber` et `@react-three/drei`.
- **UI & Animations :** Material-UI (MUI v7), `@emotion/react`, Framer Motion et GSAP.
- **Rendu Mathématique & Édition :** éditeur Markdown avec rendu LaTeX via `react-markdown`, `remark-math`, `rehype-katex` et assainissement via `rehype-sanitize`.
- **Data Fetching & State :** `@tanstack/react-query` pour les requêtes asynchrones et le cache API, couplé à `zustand` pour la gestion de l'état global.
- **Routage :** `react-router-dom` v7.
- **Tests :** `vitest` combiné à `@testing-library/react` et `jsdom`.
- **Qualité & Pre-commit :** `eslint` v9, `prettier`, `lint-staged` et `lefthook`.

## 🏗 Architecture et Organisation des dossiers

L'architecture est structurée par grandes responsabilités techniques, typique d'une application React moderne de grande envergure.

- `src/components/` : Composants UI réutilisables, formulaires, champs d'entités (`NodeFields/`) et composants 3D (`InstancedEdges.tsx`, etc.).
- `src/hooks/` : Logique réutilisable et séparation des préoccupations. Contient des hooks génériques vitaux tels que `useEntityData.ts` et `useEntityEdit.ts`.
- `src/services/` : Communication avec l'extérieur.
  - `api.ts` : Centralise toutes les requêtes vers le backend (fetch enveloppé).
  - `logger.ts` : Point d'entrée pour la capture d'exceptions.
- `src/stores/` : État global côté client via Zustand (ex: `useGraphStore.ts`, `useUIStore.ts`).
- `src/pages/` : Vues et écrans majeurs routés de l'application.
- `src/types/` : Définitions TypeScript strictes pour les API et le modèle de données.
- `src/locales/` & `i18n.ts` : Gestion du multi-linguisme (i18next).
- `src/setupTests.ts` : Configuration de l'environnement de test Vitest (Mocks de `matchMedia`, `ResizeObserver`, etc.).

## 📜 Conventions Observées

### 1. Data-Flow et Appels API (React Query)
Le projet applique un pattern puissant de **gestion des entités via des hooks génériques**. Le fichier `useEntityData.ts` encapsule `@tanstack/react-query` et fournit un mécanisme abstrait :
* Les entités (category, type, mathematicien, concept) ont une configuration dédiée.
* Le hook gère de façon transparente les **mises à jour optimistes** (Optimistic UI) et effectue un **rollback automatique** en cas d'erreur API, garantissant la cohérence UI.

### 2. Gestion des Erreurs et Log
La gestion des requêtes dans `api.ts` repose sur une fonction générique `request<T>`.
* Les erreurs sont typées via une interface `ApiError` et un Type Guard `isApiError`.
* Timeout de 10 secondes par défaut, et détection des "requêtes longues" (> 3s) pour afficher un loader toast interactif (`react-toastify`).
* Si une erreur survient (réseau, 401, timeout), une notification Toast est affichée à l'utilisateur, et l'erreur est escaladée vers `captureException` (`services/logger.ts`) pour journalisation (par ex. pour Sentry).

### 3. Sécurité (XSS)
Toute chaîne de caractères susceptible de contenir du HTML ou du LaTeX (typiquement les définitions mathématiques) subit une désinfection systématique. L'utilisation de `dangerouslySetInnerHTML` est strictement couplée à `DOMPurify.sanitize()`.

### 4. Tests
* Les tests automatisés utilisent `vitest`.
* Le cycle d'isolation est respecté ; les tests de services (ex. `api.test.ts`) mockent entièrement `globalThis.fetch` ainsi que les variables globales dépendantes (comme `window.location`).
* `setupTests.ts` prépare l'environnement DOM (`jsdom`) en simulant les APIs navigateur non disponibles.

### 5. Typage et Linting
Le projet est en *strict mode* sous TypeScript. L'utilisation du type `any` est considérée comme une anomalie (bloquée par le linter), encourageant l'utilisation d'interfaces strictes (dans `src/types/`) et de génériques robustes.
