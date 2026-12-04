# Prise en main — Script Studio

Script Studio est un dossier HTML autonome. Il n’y a rien à installer et aucun compte à créer.

## Démarrer

1. Décompresse le dossier complet si tu as reçu une archive.
2. Ouvre `index.html` dans Chrome, Firefox, Edge ou Safari.
3. Crée un projet, importe le projet exemple ou pars d’une suggestion.

Garde ensemble `index.html`, `css/`, `js/`, `docs/`, `examples/` et `schemas/`. Les chemins sont relatifs : le dossier peut être déplacé ou copié sur un autre ordinateur.

## Les six espaces

- **Accueil** : créer ou ouvrir un projet, reprendre les projets récents.
- **Studio** : informations du film, pitch, synopsis, traitement, références et versions.
- **Écriture** : séquences, actions, dialogues, personnages liés, notes et impression du scénario.
- **Narration** : actes, personnages et arcs, intrigues secondaires, chronologie.
- **Réalisation** : découpage technique, storyboard, lieux et matériel.
- **Robot** : contrôles de champs et d’associations, avec rapport imprimable.

La barre du bas permet de passer d’un espace à l’autre. Les onglets de chaque espace ouvrent ses pages internes. Les données affichées viennent du même projet.

## Sauvegarder et déplacer un projet

Le navigateur conserve les projets dans son stockage local. Utilise **Fichier → Enregistrer** ou le raccourci `Ctrl+S` / `⌘S`. Pour transférer un projet, utilise **Fichier → Exporter le projet JSON**, puis **Fichier → Importer un projet JSON** sur l’autre appareil. Les images du storyboard sont incluses au fichier exporté.

Les données locales sont propres au navigateur et à l’appareil. Une exportation JSON régulière reste la meilleure copie de secours.

## Impression et PDF

Les commandes **Imprimer / PDF** ouvrent la fenêtre d’impression du navigateur. Choisis « Enregistrer au format PDF » dans cette fenêtre. Le résultat suit la page ou le rapport actuellement affiché.

## Vérification du dossier

Avec Node.js 18 ou plus récent, lance `npm test` depuis le dossier. Ce contrôle vérifie la syntaxe JavaScript, les ressources locales, les destinations de navigation et l’absence de dépendance réseau obligatoire. Il ne remplace pas l’essai interactif dans un navigateur.
