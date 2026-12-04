# Architecture — Falcon Keys Script Studio

## Phase 1 · Base HTML autonome

| Fichier | Responsabilité |
|---|---|
| `index.html` | Point d’entrée unique, espaces, menus, formulaires et dialogues natifs |
| `css/styles.css` | Variables Cinema Gold, composants partagés, responsive et impression |
| `js/app.js` | Navigation, modèle projet, stockage local, import/export et rendu des espaces |

## Modèle de projet V1

Le format de sauvegarde natif est distinct du format d’échange Production Tools.

- `format`: `falconkeys-scriptstudio-project`
- `schemaVersion`: `1.0.0`
- `id`: identifiant stable du projet
- `createdAt`, `updatedAt`: dates ISO 8601
- `scenes`, `characters`, `acts`, `shots`, `notes`: collections liées par des identifiants

Les objets sont stockés sous une clé locale propre au projet. Une clé séparée mémorise le projet actif. L’export JSON est une copie portable du modèle courant. Le schéma d’échange interapplications sera ajouté dans une phase dédiée, avec son propre validateur.

## Principes

- Pas de dépendance CDN ou de service réseau obligatoire.
- Chemins relatifs pour le CSS et le JavaScript.
- Pas de secrets ou de clés API côté client.
- Le Robot n’annonce pas de capacités IA absentes.
- Les valeurs d’utilisateur sont échappées avant leur rendu HTML.
- Les fonctionnalités non encore implémentées restent présentées comme en préparation.

## Étapes suivantes

1. Éditeur de scénario et gestion complète des séquences.
2. Modèle partagé pour personnages, intrigues et chronologie.
3. Storyboard, plans et préparation de tournage.
4. Contrôles déterministes et rapports du Robot.
5. Format d’échange Production Tools et validation interapplications.
6. Exports, tests de non-régression et guide PDF.
7. Portage portable, après validation HTML.
