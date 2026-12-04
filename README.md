# Falcon Keys — Script Studio

**Version de travail 0.3 · dossier autonome prêt pour la recette**

Script Studio est un atelier de conception de films : partir d’une idée, ouvrir ou créer un projet, puis le développer dans des espaces consacrés au Studio, à l’Écriture, à la Narration, à la Réalisation et au Robot. Le projet est gratuit et distribué sous licence MIT.

## Démarrer

Ouvre `index.html` dans un navigateur moderne. Aucun serveur, compte, abonnement ou accès internet n’est requis. Les feuilles de style et le JavaScript sont locaux.

## Fonctionnel dans cette version

- Accueil avec les parcours **Ouvrir un projet**, **Nouveau projet** et **Créer à partir de zéro avec suggestions**.
- Navigation permanente entre Accueil, Studio, Écriture, Narration, Réalisation et Robot.
- Studio : fiche projet, documents artistiques, références, versions et exports imprimables.
- Sauvegarde locale de plusieurs projets et reprise depuis la liste des récents.
- Import de projets JSON et export du projet courant en `.fkproject.json`.
- Écriture : séquences ordonnables, actions, dialogues, personnages liés, notes et aperçu scénaristique.
- Narration : actes, personnages et arcs, intrigues secondaires et chronologie.
- Réalisation : découpage technique, vignettes de storyboard, lieux et matériel.
- Robot : contrôles déterministes de champs manquants et d’associations ; rapport imprimable. Aucune IA simulée.
- Idées de départ locales : elles ne sont pas générées par une IA.
- Mise en page Cinema Gold et aperçu du scénario sur fond papier.

Les outils avancés de production, la restauration de versions, le dépouillement, les exports spécialisés et le schéma commun Production Tools restent à construire.

## Données et vie privée

Les projets sont enregistrés dans le stockage local du navigateur utilisé. Ils ne sont pas transmis à un serveur. Pour déplacer un projet vers un autre appareil ou navigateur, utilise **Fichier → Exporter le projet JSON**, puis importe ce fichier sur l’autre appareil. Les images de storyboard sont intégrées au projet JSON, avec une limite de 2,5 Mo par image.

## Structure du dossier

```text
index.html                 Entrée de l’application
css/styles.css             Identité visuelle Cinema Gold, responsive et impression
js/app.js                  Navigation, modèle, stockage et interactions
docs/                      Guide de prise en main et architecture
examples/                  Projet exemple importable
schemas/                   Schéma JSON du format natif
tests/                     Vérifications statiques sans dépendance
LICENSE                    Licence MIT
package.json               Commandes de vérification locales
```

## Compatibilité et limites

Conçu pour les versions modernes de Chrome, Edge, Firefox et Safari. La sauvegarde repose sur le stockage local du navigateur ; elle ne remplace pas une copie JSON externe. Consulte [le guide de prise en main](docs/guide-utilisateur.md) et ouvre `examples/projet-exemple.fkproject.json` avec **Fichier → Importer un projet JSON** pour découvrir les pages reliées. Lance `npm test` ou `node tests/check-static.mjs` pour vérifier la structure hors ligne. Les tests interactifs navigateur restent à effectuer dans un environnement disposant d’un navigateur compatible. Les portables macOS et Windows seront étudiés après validation de la version HTML.

## Licence

MIT. Voir [LICENSE](LICENSE).
