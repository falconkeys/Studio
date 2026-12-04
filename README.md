# Falcon Keys — Script Studio

**Version de travail 0.4 · application HTML autonome, hors ligne**

Script Studio accompagne la préparation d’un film, de la première idée au découpage de tournage. Les six espaces partagent un même projet : **Accueil, Studio, Écriture, Narration, Réalisation et Robot**. L’interface Cinema Gold fonctionne sans compte ni dépendance réseau.

## Démarrer

Ouvre `index.html` dans un navigateur moderne. Garde ensemble `index.html`, `css/`, `js/`, `docs/`, `examples/` et `schemas/`. Pour contrôler le dossier avec Node.js 18+, lance `npm test`.

## Pages et fonctions

- **Accueil** : ouvrir/importer un projet, en créer un, reprendre un projet récent ou partir d’une suggestion locale complète.
- **Studio** : tableau de bord, informations générales et production, pitch, synopsis court et développé, traitement, notes d’intention, références, dossier artistique, versions restaurables et exports.
- **Écriture** : éditeur par séquence, aperçu scénaristique, actions, dialogues, personnages, parenthèses, transitions, voix off, notes, réorganisation des scènes, recherche/remplacement, versions, export TXT/Fountain et impression PDF.
- **Narration** : actes et modèles de structure, intrigues, fiches détaillées des personnages, relations, chronologie à deux ordres, lieux et thématiques.
- **Réalisation** : storyboard illustré, tableau de découpage technique avec colonnes sélectionnables, ordre des plans, liste triable et exportable en CSV/PDF, casting, équipe, direction artistique, lumière, son, lieux, matériel et références visuelles.
- **Robot** : statistiques locales, répartition des répliques, présence des personnages, contrôles de continuité, rapports imprimables et pistes de travail fondées sur les champs manquants. Il ne réécrit pas le scénario et ne prétend pas être une IA.

Les onglets de chaque espace et la navigation du bas ouvrent les pages. Les fiches sont éditables; leurs associations utilisent les identifiants du même projet pour relier personnages, scènes, plans, lieux, casting et matériel.

## Projets, sauvegarde et échanges

Les projets restent dans le stockage local du navigateur. Les sauvegardes JSON natives servent à transférer ou archiver un projet; une sauvegarde locale de sécurité est également conservée. L’historique permet de créer des points de reprise et de restaurer une version.

L’export **Production Tools** produit un JSON d’échange. Les catégories sont sélectionnables; images intégrées et coordonnées personnelles sont décochées par défaut. Les tableaux de découpage s’exportent en CSV. Les commandes d’impression du navigateur permettent d’enregistrer les pages prévues en PDF.

Une image de storyboard est intégrée au projet natif (2,5 Mo maximum par image). La capacité totale dépend du navigateur et de l’appareil; garde une copie JSON externe.

## Dossier

```text
index.html                 Point d’entrée et modales
css/styles.css             Identité visuelle, écrans adaptatifs et impression
js/app.js                  Modèle commun, navigation, données et interactions
docs/                      Guide utilisateur et architecture
examples/                  Projet exemple importable
schemas/                   Schémas JSON natif et échange
tests/                     Contrôles statiques
```

## Vérification et limites

`npm test` vérifie la syntaxe JavaScript, l’intégrité structurelle HTML, les ressources locales, le format JSON et le projet exemple. La recette interactive n’est pas encore validée : l’environnement utilisé ne dispose pas du binaire Chromium exécutable. Le site doit donc être ouvert et essayé dans un navigateur utilisateur avant de considérer la recette terminée.

La sauvegarde locale est propre au navigateur et à l’appareil. N’efface pas ses données avant d’avoir exporté les projets que tu veux conserver. La licence du code est MIT (voir `LICENSE`).
