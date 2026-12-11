# Product — MathGraph

## Plateforme
Application web collaborative (SPA React 19 + Three.js / React Three Fiber + MUI v7), connectée à l'API FastAPI `mathgraph_backend` et hébergée sur Railway.

## Utilisateurs
Étudiants, enseignants, chercheurs amateurs et contributeurs souhaitant visualiser l'architecture des mathématiques en 3D, consulter des démonstrations en LaTeX et enrichir collaborativement les fiches de concepts.

## Finalité Produit
Offrir une exploration fluide et lisible du graphe des concepts mathématiques (théorèmes, axiomes, lemmes, mathématiciens, frise chronologique, Machine à Remonter le Temps, Appel à Contributions) couplée à une expérience d'édition collaborative sécurisée et réversible.

## Périmètre du Dépôt Frontend (`maths_graph_typescript`)
- Rendu 3D performant du graphe (`@react-three/fiber`, `@react-three/drei`, GSAP).
- Édition Markdown + LaTeX en temps réel (KaTeX) avec prévisualisation assainie (`DOMPurify` / `rehype-sanitize`).
- Gestion générique des entités (optimistic UI + rollback via React Query), historique/diff, brouillons, commentaires, notifications et panneau d'administration.
- Déploiement statique immuable (Docker/Nginx) avec injection de `VITE_BACKEND_LINK` au runtime via `env.sh`.

## Principes Produit
1. **Clarté visuelle & Mathématiques lisibles** : contraste fort en mode sombre et clair, formules LaTeX fluides sans débordement.
2. **Fluidité 3D** : instanciation des nœuds/arêtes et animations caméra douces.
3. **Sécurité & Résilience réseau** : zéro faille XSS, timeouts maîtrisés, retours utilisateur explicites via toasts.
