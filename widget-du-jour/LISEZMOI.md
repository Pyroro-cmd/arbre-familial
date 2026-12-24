# Widget « La famille, chaque jour »

Un carré pour l'écran d'accueil de l'iPhone ou de l'iPad, dans l'app Claude. Chaque jour à minuit : une date de la famille
(naissance, mariage, décès ce jour-là, sinon la prochaine) et un fait insolite, avec un bouton pour en voir un autre. Toucher la
date ouvre la personne sur le site ; toucher le fait ouvre le récit.

**Un site web ne peut pas poser de widget sur un téléphone, et un widget Claude ne se partage pas : chacun fait le sien avec son
propre compte Claude.** Il faut un abonnement Claude Pro, Max ou Ultra, iOS 26.4 ou plus récent, et l'app Claude à jour.

## Créer son widget (pour le Claude de Nils, par exemple)

Tout est fabriqué et contrôlé : ne rien redessiner, ne pas relancer les contrôles.
1. `git pull`.
2. Créer un seul artefact, privé, avec `create_from_type` : slug `6a620ad4-b9b6-4c58-98c7-c1bfa392248f` (type « iPhone widget »), titre
   « La famille, chaque jour ».
3. Avec `publish_files` (mode `patch`, libellé « Widget »), y mettre les trois fichiers de ce dossier : `preview.json`, `widget.js`,
   `widget.json`. Rien d'autre.
4. Donner à la personne les étapes ci-dessous.

## Mettre à jour un widget déjà créé (pour le Claude de Nils)

1. `git pull`, puis trouver l'artefact « La famille, chaque jour » dans le compte de la personne (`list_artifacts`) et sa version (`list_files`).
2. Avec `publish_files` (mode `patch`, libellé « Widget », `base_version` = cette version), y remettre `preview.json`, `widget.js` et `widget.json`.
   Ne pas créer un second artefact.
3. Sur le téléphone, rien à refaire : ouvrir l'app Claude une fois, et toucher « Mettre à jour » sur la carte du widget si le bouton s'affiche.

## Poser le widget sur le téléphone

1. Mettre à jour l'app Claude dans l'App Store, puis l'ouvrir une fois.
2. Garder le doigt sur un endroit vide de l'écran d'accueil, toucher « Modifier », puis « Ajouter un widget ».
3. Choisir **Claude**, glisser jusqu'à **Widgets** et prendre le **grand carré** (il occupe à peu près la moitié de l'écran).
4. Toucher « Ajouter le widget », puis « Choisir », puis « La famille, chaque jour ».
5. Au choix : garder le doigt sur le widget, « Modifier le widget », « Côté de la famille » : Les deux, Carole ou Olivier.

## Changer le contenu

- `faits.json` : les faits insolites, `[côté, titre, texte, numéro du récit dans public/data/notices.json]` ; côté : `c` Carole,
  `o` Olivier, `b` les deux. Titre de 50 caractères au plus, texte de 120 au plus.
- Les dates viennent seules de `public/data/people.json` (dates exactes seulement). Écartés : les personnes nées après 1904 sans date
  de décès (peut-être vivantes), les mariages et décès après 1950.
- `modele.js` : le dessin et le fonctionnement. `node widget-du-jour/faire.mjs` fabrique `widget.js` ; ne pas modifier `widget.js` à la main.
  Après un changement : charger la compétence `iphone-widget-builder`, lancer son contrôle sur ce dossier (`check.mjs`, puis `--page`, qui refait
  `preview.json`), puis publier une nouvelle version du même artefact.
- Le widget garde ses dates en lui : après de nouvelles recherches, chacun demande à son Claude « mets à jour mon widget de famille ».
