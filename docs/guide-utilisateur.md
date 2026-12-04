# Guide utilisateur — Falcon Keys Script Studio 0.4

## 1. Ouvrir l’application

Décompresse le dossier et ouvre `index.html` dans Chrome, Firefox, Edge ou Safari. Les ressources sont locales. Ne sépare pas `index.html` de `css/` et `js/`.

La barre inférieure mène aux six espaces. Les onglets en haut de chaque espace mènent à ses pages internes. Les données affichées viennent du projet actif.

## 2. Créer ou reprendre un projet

Depuis **Accueil**, choisis **Nouveau projet**, **Ouvrir un projet** ou **Créer à partir de zéro**. Les champs initiaux sont facultatifs sauf le titre. Une suggestion préremplit thème, ambiance, personnage, objectif, conflit, lieu, époque, structure et durée; tu peux tout modifier.

Les projets sont enregistrés dans le navigateur. Les projets récents sont propres à ce navigateur. Pour un transfert ou une sauvegarde durable, utilise **Studio → Exports → Exporter le projet JSON**. Pour ouvrir un fichier, utilise **Fichier → Ouvrir**.

## 3. Studio — dossier du film

- **Tableau de bord** : repères calculés depuis le texte et raccourcis vers les autres espaces.
- **Informations** : titre, genre, public, auteur, production, équipe de référence et dates envisagées.
- **Production** : calendrier prévisionnel et renvoi vers l’équipe technique.
- **Pitch, Synopsis, Traitement, Notes d’intention** : champs éditables et impression PDF via la boîte d’impression du navigateur.
- **Références, Documents & notes** : matière artistique et notes générales.
- **Versions** : crée un point de reprise nommé; restaure-le après confirmation.
- **Exports** : copie JSON native, import, restauration automatique ou préparation d’un export sélectif vers Production Tools.

## 4. Écriture — scénario

Dans **Scénario**, ajoute des séquences puis des paragraphes de type action, personnage, dialogue, parenthèse, transition, voix off, texte libre ou note. L’aperçu papier suit les modifications. La liste latérale permet de filtrer et déplacer les séquences; l’inspecteur rassemble en-tête, acte, durée, personnages présents, résumé et besoins de tournage.

Les pages **Séquences**, **Dialogues**, **Personnages**, **Notes** et **Versions** offrent des vues éditables des données du projet. Les exports TXT et Fountain créent des fichiers texte; **Imprimer / PDF** ouvre la fenêtre d’impression du navigateur. `Ctrl+S` ou `⌘S` enregistre le projet. Le menu Affichage propose aussi le mode concentration et le plein écran.

## 5. Narration — structure du récit

- **Structure** : ajoute et réordonne les actes. Les modèles trois actes, cinq actes, voyage du héros, non linéaire et libre remplacent les cartes d’actes après confirmation; les séquences restent en place.
- **Intrigues** : consigne enjeux, obstacles, révélations, retournements et résolutions.
- **Personnages** : distingue les personnages fictifs des comédiens du casting. Ajoute objectifs, histoire, traits, conflits et arc; associe un comédien depuis Casting.
- **Relations** : relie deux personnages et décrit la relation.
- **Chronologie** : distingue l’ordre chronologique de l’ordre narratif.
- **Lieux** : lieux de fiction et contraintes de décors.
- **Thématiques** : thèmes liés au dossier du Studio.

## 6. Réalisation — préparation du tournage

- **Storyboard** : ajoute des vignettes, associe scène et plan, importe une image (2,5 Mo maximum par image), puis imprime la page si besoin.
- **Découpage technique** : une ligne par plan, liée à une séquence. Utilise « Choisir les colonnes affichées » pour simplifier la table; déplace, duplique et supprime les lignes depuis leurs boutons d’action. Colonnes : description, valeur, angle, axe, mouvement, caméra, optique, focale, cadence, diaphragme, ISO, shutter, filtre ND, balance des blancs, durée, décor, personnages, dialogue/action, lumière, son, matériel, notes de réalisation et observations. Exporte en CSV ou imprime en PDF.
- **Liste des plans** : vue synthétique triable par séquence, décor, valeur, personnage, matériel ou ordre de tournage, générée depuis le découpage.
- **Casting / Équipe** : fiches distinctes pour artistes et techniciens. Les coordonnées restent locales et ne partent dans l’échange Production Tools que si tu coches leur catégorie.
- **Direction artistique, Lumière, Son** : notes et réglages liés au projet.
- **Lieux, Matériel, Références visuelles** : informations de tournage communes aux séquences et plans.

## 7. Robot — contrôles locaux

Lance les contrôles pour repérer les champs manquants, séquences sans contenu/décor/moment, personnages non reliés, plans non associés et absence de lieux. Les pages Personnages et Dialogues comptent les présences et répliques; les pistes de travail signalent des champs à approfondir sans réécrire le récit. Le rapport est enregistré au projet et imprimable. Il s’agit de règles locales; le Robot ne juge pas la qualité du récit et ne modifie pas le scénario.

## 8. Export et impression

Dans **Production Tools**, coche uniquement les catégories à transmettre. Les images et coordonnées personnelles sont décochées par défaut. Le fichier produit est un JSON d’échange distinct du fichier natif. L’import de cet échange reprend les données présentes dans les catégories sélectionnées.

Les boutons **Imprimer / PDF** appellent l’impression du navigateur. Dans la boîte d’impression, sélectionne **Enregistrer au format PDF**.

## 9. Contrôle du dossier

Depuis le dossier du projet, lance `npm test` (Node.js 18+). Cela contrôle la syntaxe JavaScript et plusieurs invariants statiques; ce n’est pas une recette interactive. L’essai des formulaires, associations, exports, impression et affichage mobile reste à faire dans un navigateur compatible.
