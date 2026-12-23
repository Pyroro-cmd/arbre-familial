# Widget « La famille, chaque jour »

Un carré pour l'écran d'accueil de l'iPhone ou de l'iPad, dans l'app Claude. Chaque jour à minuit : une date de la famille
(naissance, mariage, décès ce jour-là, sinon la prochaine) et un fait insolite, avec un bouton pour en voir un autre. Toucher la
date ouvre la personne sur le site ; toucher le fait ouvre le récit.

**Un site web ne peut pas poser de widget sur un téléphone, et un widget Claude ne se partage pas : chacun fait le sien avec son
propre compte Claude.** Il faut un abonnement Claude Pro, Max ou Ultra, iOS 26.4 ou plus récent, et l'app Claude à jour.

## Pour le Claude de la personne qui demande ce widget (Nils, par exemple)

Tout est prêt : ne rien redessiner.
1. `git pull`, puis charger la compétence `iphone-widget-builder` (créateur de widgets iPhone).
2. Le widget est dans ce dossier : `widget.js`, `widget.json`, `preview.json`, `look.json`. Il a passé tous les contrôles.
   Si l'arbre a changé depuis, lancer d'abord `node widget-du-jour/faire.mjs` (depuis la racine du dépôt), puis le contrôle de la
   compétence sur ce dossier (`check.mjs`, puis `--page`), qui refait `preview.json`.
3. Créer un artefact à partir du type « iPhone widget » (le contrôle donne son adresse), titre « La famille, chaque jour », et y
   mettre `preview.json`, `widget.js` et `widget.json`. Un seul artefact, privé.
4. Donner à la personne les étapes ci-dessous.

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
- Le widget garde ses dates en lui : après de nouvelles recherches, chacun demande à son Claude « mets à jour mon widget de famille ».
