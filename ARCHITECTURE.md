# Architecture — Falcon Keys Script Studio

## Base HTML autonome · pages de projet

| Fichier | Responsabilité |
|---|---|
| `index.html` | Point d’entrée unique, espaces, menus, formulaires et dialogues natifs |
| `css/styles.css` | Variables Cinema Gold, composants partagés, responsive et impression |
| `js/app.js` | Navigation, modèle commun, stockage local, import/export, édition et rendu des pages |

## Modèle de projet V1

Le format de sauvegarde natif est distinct du format d’échange Production Tools.

- `format`: `falconkeys-scriptstudio-project`
- `schemaVersion`: `1.0.0`
- `id`: identifiant stable du projet
- `createdAt`, `updatedAt`: dates ISO 8601
- `scenes`, `characters`, `acts`, `shots`, `locations`, `equipment`, `notes`: collections liées par des identifiants
- `plots`, `timeline`, `storyboard`, `versions`: collections complémentaires
- Documents artistiques et références : champs du projet

Les objets sont stockés sous une clé locale propre au projet. Une clé séparée mémorise le projet actif. L’export JSON est une copie portable du modèle courant. Les images de storyboard de 2,5 Mo maximum sont encodées dans l’objet du projet. Le schéma d’échange interapplications sera ajouté dans une phase dédiée, avec son propre validateur.

## Pages reliées

- **Studio** modifie le dossier artistique et les informations générales. Son tableau de bord reprend les compteurs issus des autres pages.
- **Écriture** gère les scènes et paragraphes. Les scènes pointent vers des personnages et un acte.
- **Narration** édite actes, personnages, intrigues et événements chronologiques.
- **Réalisation** relie plans et vignettes de storyboard aux scènes ; lieux et matériel sont stockés dans le même projet.
- **Robot** inspecte localement les relations et champs, puis stocke un rapport dans le projet.

Les pages utilisent toutes le même objet projet et sauvegardent dans le même stockage local.

## Principes

- Pas de dépendance CDN ou de service réseau obligatoire.
- Chemins relatifs pour le CSS et le JavaScript.
- Pas de secrets ou de clés API côté client.
- Le Robot n’annonce pas de capacités IA absentes.
- Les valeurs d’utilisateur sont échappées avant leur rendu HTML.
- Les fonctionnalités non encore implémentées restent présentées comme en préparation.

## Étapes suivantes

1. Recette manuelle dans un navigateur et correction des anomalies.
2. Gestion des versions avec restauration et sauvegardes de sécurité.
3. Dépouillement, préparation avancée, gestion d’équipe et casting.
4. Format d’échange Production Tools et validation interapplications.
5. Exports spécialisés, tests de non-régression et guide PDF.
6. Portage portable, après validation HTML.
