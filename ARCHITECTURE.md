# Architecture — Script Studio 0.4

## Organisation

`index.html` rassemble six espaces persistants, leur navigation et les dialogues natifs. `css/styles.css` définit Cinema Gold, les écrans adaptatifs et l’impression. `js/app.js` gère le modèle commun, le rendu des pages, la persistance locale, l’import/export et les événements. Aucune bibliothèque externe n’est requise au lancement.

## Modèle de projet commun

Tous les espaces lisent et modifient un objet projet unique. Les collections utilisent des identifiants : personnages fictifs et comédiens restent distincts; séquences, actes, plans, vignettes, lieux et besoins techniques peuvent être associés entre eux. À l’import, les anciennes associations scène-personnage par nom sont converties en identifiants lorsqu’une fiche correspond.

Le fichier natif utilise `falconkeys-scriptstudio-project`, version de schéma `1.0.0`. L’échange vers Production Tools utilise `falconkeys-production-exchange`, version `1.0.0`, avec manifeste des catégories choisies. Images et coordonnées personnelles sont explicitement facultatives. Deux schémas JSON décrivent ces formats.

## Stockage et historique

Chaque projet est sérialisé sous sa propre clé localStorage; une clé désigne le projet actif et une courte liste permet de reprendre les derniers projets. Une sauvegarde de sécurité automatique conserve l’état précédent au plus une fois par minute. Les versions nommées contiennent un instantané complet restaurable. L’utilisateur doit exporter son JSON pour une archive durable ou un transfert.

## Rendu et opérations

La navigation et les actions partagent une délégation d’événements. Les champs modifient les collections par identifiant. Le tableau technique pilote la liste dérivée et l’export CSV; ses colonnes visibles sont configurables. Les actions d’impression passent par la boîte d’impression du navigateur. Les contrôles et statistiques du Robot sont locaux et ne réécrivent pas les textes.

## Contraintes hors ligne

Les styles et scripts sont voisins de `index.html`; les chemins relatifs permettent de déplacer le dossier complet. Aucun appel réseau n’est nécessaire. Les quotas de stockage du navigateur s’appliquent, surtout avec des images de storyboard. Les contrôles Node vérifient le code et la structure, mais une recette interactive dans un navigateur compatible reste indispensable.
