# Architecture — Script Studio

## Organisation

L’application est une page HTML autonome avec feuilles de style et JavaScript locaux. Elle ne charge aucune bibliothèque ni ressource depuis un CDN.

| Élément | Rôle |
|---|---|
| `index.html` | Structure de l’application, espaces, formulaires et fenêtres de dialogue |
| `css/styles.css` | Identité Cinema Gold, composants, adaptation aux écrans et impression |
| `js/app.js` | Navigation, modèle de projet, stockage local, import/export et rendu |
| `schemas/project.schema.json` | Description du format natif JSON |
| `examples/projet-exemple.fkproject.json` | Projet de démonstration importable |
| `tests/check-static.mjs` | Contrôles de structure et de ressources locales |

## Données partagées

Tous les espaces utilisent le même objet projet et des identifiants stables pour relier les séquences, actes, personnages, plans et vignettes. Le navigateur stocke le projet courant et les projets récents dans `localStorage`. Les exportations sont des fichiers JSON portables.

Le Robot applique des contrôles déterministes aux champs et liens renseignés. Il ne prétend pas effectuer une analyse dramaturgique ni appeler une intelligence artificielle.

## Principes de développement

- Hors ligne par défaut et chemins relatifs.
- Aucun secret, compte ou service externe requis.
- Échapper les contenus saisis avant leur insertion dans le HTML.
- Séparer les données du format d’échange Production Tools.
- Ne déclarer comme validés que les parcours réellement essayés dans un navigateur.

## Étapes restant à valider

La vérification statique peut être lancée avec `npm test`. La recette navigateur couvre la création, la modification, la reprise et l’import/export, les associations entre espaces, l’impression et l’affichage mobile. Les versions avec restauration, exports spécialisés et intégration Production Tools restent des évolutions ultérieures.
