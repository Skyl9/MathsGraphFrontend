# Product — MathGraph *(nom temporaire — renommage prévu)*

## Promesse Cœur
Une cartographie interactive et collaborative des mathématiques qui permet de voir visuellement d'où provient chaque notion — des axiomes et définitions fondateurs jusqu'aux lemmes et théorèmes démontrés — tout en inscrivant ces idées dans l'histoire des mathématiques et les parcours des mathématiciens qui les ont bâties. Chaque concept réunit énoncé rigoureux, démonstration lorsqu'elle existe, filiation historique, biographies associées et sources, avec une ouverture progressive vers la vérification formelle. La base est enrichie collaborativement par des auteurs humains, qui peuvent aussi déléguer l'édition à des agents externes sous leur responsabilité.

## Utilisateurs Cibles & Principe UX (Double Profondeur)
1. **Curieux & vulgarisation scientifique** : entrée visuelle claire, navigation intuitive, contexte historique et compréhension rapide des liens.
2. **Communauté avancée & formalisation** : accès sans friction aux énoncés rigoureux, démonstrations complètes en LaTeX, dépendances exactes et preuves **Lean 4** (couche progressive).

→ L'interface (à refondre via une maquette dédiée dans `Maquette_Studio`) repose sur la **divulgation progressive** : simple et visuelle en surface, rigoureuse et complète en profondeur.

## Modèle de Contribution, Gouvernance & Non-Objectifs
- **Contributions humaines (modèle Wiki ouvert)** : édition directe sans validation administrative préalable, sécurisée par l'historique complet, la comparaison et la réversibilité. Les discussions par champ, les notifications de suivi et les profils contributeurs sont au cœur de la qualité encyclopédique.
- **Édition déléguée aux agents externes (exclusivement via MCP)** : aucune IA embarquée dans l'interface ; les agents externes publient ou proposent des modifications sous la bannière d'un compte auteur humain, qui choisit librement entre validation manuelle et publication automatique.
- **Mise à jour automatique du graphe** : le graphe est toujours recalculé automatiquement en conséquence des éditions (aucun déclenchement manuel par l'utilisateur).
- **Non-objectifs explicites** : aucun couplage avec `AnkiDraft`, aucune preuve formelle obligatoire pour publier, hébergement exclusif **Railway**.

## Périmètre du Dépôt Frontend (`maths_graph_typescript`)
- **Exploration à double profondeur (Divulgation progressive)** : offrir une porte d'entrée visuelle immédiate aux curieux (graphe 3D global, frise chronologique historique, navigation fluide entre domaines) tout en donnant aux mathématiciens et formalisateurs un accès sans friction aux énoncés précis, démonstrations complètes, sources, dépendances exactes et statuts/preuves **Lean 4**.
- **Double vue 3D macro & 2D locale** : combiner la scène 3D interactive globale avec une vue **2D locale** dédiée à l'étude d'un concept (arbre orienté *prérequis ↔ concept ↔ conséquences* calculé côté client), sans aucun bouton de recalcul manuel du graphe.
- **Atelier collaboratif Wiki & Pilotage des agents MCP du compte** : proposer l'édition directe de fiches avec prévisualisation mathématique, les discussions par champ, la consultation d'historique (*diff* et *rollback*), la boîte de revue des propositions en attente ainsi que l'interface de profil permettant à l'utilisateur de gérer ses jetons MCP et sa politique de publication (validation manuelle ou publication automatique), **sans aucune IA ni chatbot embarqué**.

> Pour l'architecture technique détaillée, la performance du bundle et le déploiement Railway, voir [`CONTEXT.md`](CONTEXT.md).
