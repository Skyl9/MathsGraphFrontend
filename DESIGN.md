# DESIGN.md — Design System MathGraph

Source unique de vérité visuelle pour le frontend `maths_graph_typescript`, alignée sur `src/theme.ts`.

## Identité Visuelle
- **Direction** : interface scientifique moderne mêlant **glassmorphism** léger au-dessus d'une scène 3D profonde, avec modes **sombre** (par défaut pour le graphe) et **clair**.
- **Règle d'or** : zéro couleur codée en dur dans les composants — utiliser les jetons du thème MUI (`theme.palette`, `theme.glassmorphism`, `theme.gradients`).

## Palette (`src/theme.ts`)

| Rôle | Mode Sombre | Mode Clair |
| --- | --- | --- |
| `primary.main` | `#7DD3FC` (sky clair) | `#0EA5E9` (sky) |
| `secondary.main` | `#C4B5FD` (violet pastel) | `#7C3AED` (violet) |
| `background.default` | `#0B1020` | `#F7FAFC` |
| `background.paper` | `#0F1428` | `#FFFFFF` |
| `text.primary` | `#E6EAF2` | `#0F172A` |
| `text.secondary` | `#B7C0D8` | `#475569` |

## Surfaces & Glassmorphism
Trois niveaux de surfaces translucides sont fournis via `theme.glassmorphism` :
- **`main`** : panneaux principaux (`blur(16px)`, opacité `0.75`, bordure subtile).
- **`card`** : cartes de contenu (`blur(12px)`, opacité `0.85`).
- **`pill`** : badges, filtres et barres flottantes (`blur(8px)`, opacité `0.80`).

Les fonds de scène et titres dégradés utilisent `theme.gradients.background` (`neon`, `default`) et `theme.gradients.text.primary`.

## Typographie, Grille & Formes
- **Police** : `Inter, Roboto, system-ui, -apple-system, Segoe UI, sans-serif` avec mise à l'échelle responsive (`responsiveFontSizes`, facteur `2.6`).
- **Grille** : base `8px` (`spacing: 8`).
- **Rayons** : `12px` par défaut (`MuiButton`: `10px`, `MuiPaper`: `14px`, `MuiCard`: `16px`).
- **Boutons** : `textTransform: "none"`, `disableElevation: true`, `fontWeight: 600`.
- **Champs texte** : `size: "small"`, `variant: "outlined"`.

## Accessibilité & Rendu Mathématique
- **Focus clavier** : `*:focus-visible` utilise un contour `3px solid` sur `primary.main` avec `outlineOffset: 3px`.
- **Formules mathématiques** : les blocs `display="true"` gèrent le défilement horizontal (`overflowX: "auto"`, `maxWidth: "100%"`) pour éviter de casser la mise en page sur petits écrans.
