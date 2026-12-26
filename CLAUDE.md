# CLAUDE.md : règles et mémoire partagée du site « Arbre de Carole et Olivier »

Ce fichier est la mémoire commune du projet. Roman et Nils travaillent chacun depuis leur
propre compte Claude : aucun des deux Claude ne voit les discussions de l'autre. **Ce fichier,
sur GitHub, est la seule mémoire partagée.** Ce qui n'y est pas écrit sera oublié.

Il est volontairement court, car il est relu à chaque message. Le détail est dans `docs/` et ne
se lit que quand le sujet le demande :
- `docs/TECHNIQUE.md` : code, base Supabase, fonctionnement détaillé de la roue, de la carte,
  des fiches, de la moissonneuse, des portraits ;
- `docs/PISTES.md` : détail de chaque piste de recherche (sources, cotes, méthodes, essais) ;
- `docs/JOURNAL.md` : journal complet depuis le 8 décembre 2026 ;
- `docs/REPARTITION.md` : qui fait quoi (Roman, Nils), tâches et états ;
- `docs/SOURCES.md`, `docs/PLAN-ARCHIVES.md` : sources à mobiliser, plan archives et images.
- `docs/RECAP.md` : récapitulatif de fin de journée de chacun, à lire au premier message du jour ;
- `DESIGN.md` : couleurs, tailles, place des boutons.

## Règles obligatoires (à chaque message, sans exception)

1. **Au début de CHAQUE message reçu** : `git pull` sur `main` (si le dépôt n'est pas encore
   ouvert dans la discussion, le cloner : `https://github.com/Pyroro-cmd/arbre-familial`).
   Si `CLAUDE.md` a changé, le relire (au moins « État actuel », « Décisions » et le haut du
   « Journal ») : l'autre personne a peut-être avancé entre-temps.
2. **À la fin de CHAQUE réponse où quelque chose a avancé** (code, base, contenu, mais aussi
   une décision, une idée retenue, un problème trouvé, une question en attente) :
   - mettre à jour ce fichier : une ligne en haut du « Journal » **et la même ligne en haut de
     `docs/JOURNAL.md`** ; garder ici les 10 dernières lignes seulement (supprimer la plus
     ancienne d'ici, elle reste dans `docs/JOURNAL.md`) ; mettre à jour « État actuel »,
     « Décisions », « En cours » ou « Pistes » si besoin, en une ou deux lignes ; le détail
     d'une piste va dans `docs/PISTES.md`, le détail technique dans `docs/TECHNIQUE.md` ;
   - mettre à jour `README.md` si une fonction visible du site a changé ;
   - `npm run build` doit réussir si du code a changé ;
   - **un seul commit avec le code et ce fichier, puis `git push` sur `main` tout de suite**.
   Une réponse n'est pas terminée tant que le push n'est pas fait.
   Si le push est refusé parce que l'autre a poussé entre-temps : `git pull --rebase`,
   régler les conflits (dans `CLAUDE.md` et `docs/`, garder les lignes des deux), puis repousser.
3. **Base Supabase** : toute modification de structure passe par une migration nommée
   (`apply_migration` du connecteur Supabase) et le même SQL est copié dans
   `supabase/migrations/AAAAMMJJHHMMSS_nom.sql`. Les ajouts de contenu (archives, faits) sont
   tracés dans `scripts/archives/` (un JSON lisible + le SQL appliqué) ; mettre à jour aussi la
   copie de secours `public/data/people.json` et vérifier qu'aucun lien n'est cassé. Il n'y a
   qu'une base : celle du site en ligne. Prévenir avant toute migration qui touche une table
   existante. Ne jamais supprimer de données sans l'accord explicite de la personne qui demande.
4. **Secrets** : le dépôt est public. Jamais de clé, mot de passe, code d'accès au site ou code
   de validation des photos dans un fichier, un commit ou une pull request. `.env.local` reste
   hors du dépôt. Ne jamais relancer `scripts/seed.py` (il recharge toute la base). Ne jamais
   modifier `archive/artefact-original.zip`.
5. **Textes du site** en français simple. Messages de commit en français.
6. **Économiser les jetons** : préférer le texte d'une page ou d'un index à une capture d'écran,
   lire seulement la partie utile d'un fichier, ouvrir `docs/` seulement si le sujet le demande.

Des contrôles automatiques aident : GitHub Actions signale tout envoi qui modifie le code, les données ou les scripts
sans modifier ce fichier (un envoi limité à `docs/` ou `README.md` passe), et dans Claude Code des rappels font `git pull` à chaque message et
empêchent de terminer si `CLAUDE.md` n'est pas à jour ou si le push n'est pas fait.

## Liens

- Site en ligne : https://arbre-familial-indol.vercel.app
- Dépôt GitHub (public) : https://github.com/Pyroro-cmd/arbre-familial (branche `main`)
- Vercel : https://vercel.com/romanswork/arbre-familial (équipe `romanswork`, plan Hobby)
- Supabase : https://supabase.com/dashboard/project/xgtishsidyfykzddimfq
  (projet « Arbre Certain van Hille », id `xgtishsidyfykzddimfq`, région eu-central-1)
- Clés API Supabase : https://supabase.com/dashboard/project/xgtishsidyfykzddimfq/settings/api-keys

## Équipe

- **Roman** (GitHub `Pyroro-cmd`) : propriétaire de GitHub, Vercel et Supabase. Valide les photos.
- **Nils** (GitHub `Nilsct-prog`, nils.certain@gmail.com) : collaborateur GitHub et membre
  Supabase. Pousse directement sur `main`, comme Roman.

## Déploiement

- Chaque push sur `main` est publié automatiquement par Vercel en 1 à 2 minutes.
- Le dépôt est public : Vercel (plan gratuit) publie aussi les commits de Nils (vérifié le
  9 décembre 2026 avec son premier push direct).
- Pour vérifier un déploiement sans ouvrir Vercel :
  `gh api repos/Pyroro-cmd/arbre-familial/commits/<commit>/status` (ligne « Vercel »).
- Si un déploiement apparaît « Blocked » sur Vercel (le dépôt est repassé en privé, par
  exemple) : prévenir Roman. Solution de secours qui marche : pousser sur une branche
  `prenom/sujet`, ouvrir une pull request, et Roman la fusionne avec « Create a merge commit ».

## Décisions

- **L'essentiel d'abord** (Roman, 24 décembre 2026) : chaque page suit l'ordre des questions d'un visiteur, le détail s'ouvre au toucher, un seul bouton foncé par écran. Ordre de la fiche, des anecdotes et des métiers : `DESIGN.md`, « L'essentiel d'abord ».
- **« Anecdote », jamais « récit »**, dans les textes du site ; **Métiers est dans l'onglet Arbre** (Roman, 25 décembre 2026).
- **Fiche : tout garder, mais replié** (Roman, 25 décembre 2026) : l'essentiel et le début de sa vie visibles, le reste en parties d'une ligne qui disent ce qu'elles contiennent ; images des villes et portraits dans la partie « Images ».
- **Noms** sur la roue et les branches (Roman, 25 décembre 2026) : prénom, NOM en capitales, dates dessous, visibles le plus tôt possible ; plus de « père de ». Sans photo : silhouette de femme, d'homme ou d'enfant.
- **Anecdotes** (Roman, 25 décembre 2026) : toujours dire de qui elles parlent (« sur son grand-père, … ») ; remplir `sujet` ou `qui` pour toute nouvelle anecdote (`lib/parente.js`) ; leur croix ramène à l'écran d'où l'on vient.
  Ne plus mettre en avant les ancêtres en double ; Carole : son père commandait le plus gros pétrolier du monde. « Décès », pas « mort », dans les étiquettes.
- **Pas de Constellation** (Nils, 25 décembre 2026 : « elle ne sert à rien ») : page supprimée, ne pas la remettre ; un ancien lien `#v=ciel` ouvre la roue.
- **Panneaux et croix** (Roman, 25 décembre 2026) : sur téléphone, toute carte se tire vers le bas pour laisser voir la roue ou la carte ; la même croix ronde partout, jamais le mot « Fermer ».
- **Pas de contour noir** autour des cases et des cartes (Roman, 24 décembre 2026 : « trop brut ») : la case choisie est soulevée par une ombre douce, avec un trait fin de sa propre couleur.
- **« i » doré** (Roman, 24 décembre 2026 ; remplace en partie le choix de Nils du 9 décembre, « pas de pastilles sur la roue ») : seulement pour une **anecdote** qui parle de
  la personne, jamais pour « à savoir ». Lettre jaune sur rond bleu nuit, dès que la case est assez grande ; ne cache jamais le nom ni la photo, ouvre l'anecdote au clic, avec un retour à la personne. Pas à l'impression.
- **Étoile jaune = personnalité connue liée** (Roman, 24 décembre 2026) : sur les cartes et la fiche, **pas sur la roue** ; dire le lien vu depuis le proche et s'il est sûr ; les personnalités vivantes sont acceptées. Liste : `lib/personnalites.js`.
  **Page « Personnalités » dans Anecdotes** (Roman, 25 décembre 2026) : une phrase `r` dit le lien avec Carole ou Olivier, jamais « pour Untel » ; à écrire pour toute nouvelle personnalité.
  Images (champ `img`) : peinture, gravure, buste, statue, armoiries, tombe ou objet libre de droits, avec auteur et licence ; Claude n'ajoute pas de photo trouvée sur internet, une photo se met à la main par Roman ou Nils.
- Roue (Roman, 23 décembre 2026 ; remplace les règles de taille de Nils du 15 décembre) : **une image fixe, comme une carte** : on
  zoome et on déplace l'écran, rien ne change de place. **Ne pas revenir au zoom qui change de personne au centre ni aux étiquettes
  « parents de … »** (essayés et refusés : « on ne sait jamais où on est »). **Roue complète à l'ouverture** ; cases de même taille sur un
  même cercle, qui rapetissent **doucement** d'une génération à la suivante (Roman, 24 décembre : « la différence est trop grande » ; les branches lointaines doivent rester grandes, le centre est plus petit) ; père et mère
  au-dessus de l'enfant, reliés par un trait bleu nuit et un trait terre cuite ; **choix « Les deux / Carole / Olivier »** ; noms jusqu'à 13 px, qui
  grandissent avec le zoom et **restent accrochés à leur case quand on se déplace** ; petite carte avec le cadre de la vue et « Vous êtes ici ». Frères et sœurs enlevés au départ, bouton pour les remettre.
- Photos de profil (Roman, 23 décembre 2026) : en avoir le plus possible ; toujours **afficher la photo**, pas seulement un
  lien, même pour les portraits trouvés sur Geneanet, dans un livre ou une vente. Rond de profil sur la roue (une vraie photo se montre dès
  l'ouverture, même dans une petite case), silhouette sans photo ; carré ailleurs. Restent valables : personnes décédées seulement, image regardée et identité vérifiée, source et auteur écrits,
  jamais un lieu à la place d'un visage, pas d'image avec le filigrane d'une agence.
- **Style du site (Roman, 24 décembre 2026 ; tout est dans `DESIGN.md`, à lire avant de toucher au design)** : cadre blanc et calme, la couleur vient
  de la famille. Palette de Roman : bleu nuit `#2E4552`, vert d'eau `#4F9B8F`, jaune `#E3C577`, orange `#E8A66C`, terre cuite `#D87659` ; père en bleu nuit, mère en
  terre cuite ; **une couleur par grand-parent au départ**, chaudes côté Carole, froides côté Olivier. Une seule police, Figtree ; boutons arrondis ; une seule ombre, pour
  ce qui est posé sur la roue ou la carte ; blocs de couleur pleine. **Ne pas revenir** aux titres à empattements, au bandeau foncé, aux angles droits ni aux filets noirs
  (« poussiéreux »).
- Textes du site (Roman, 23 décembre 2026) : 13, 14, 15, 17, 20, 24, 30 px (11 pour les légendes) ; ne pas en ajouter.
  Écrire pour quelqu'un qui ne connaît ni la généalogie ni le site : pas d'abréviation (sauf dates sur la roue), pas de
  chiffre sans son explication, « touchez » plutôt que « cliquez ».
- Noms (Roman, 23 décembre 2026 ; complète le choix de Nils du 15 décembre) : prénom double en entier (« Marie Honorine »), pas de
  prénoms du milieu (« Monique Pennehouat »), sauf pour distinguer deux personnes du même nom nées à moins d'un siècle d'écart
  (« Joseph Désiré Certain », « Joseph Henri Certain »). Règle dans `lib/names.js`.
- Pas de dessin ancien (Roman, 23 décembre 2026 : retiré, pas pertinent).
- **Téléphone** (Roman, 24 décembre 2026 : « on faisait beaucoup d'actions » ; remplace la barre unique avec un menu) : les pages en bas de l'écran, un toucher chacune ; recherche toujours
  ouverte en haut ; **photos visibles sans rien toucher**, sur la roue dès l'ouverture, **petites** : chacune tient dans sa case ; petite fiche avec les proches en photo ; gestes (pousser, tirer, balayer). Règles : `DESIGN.md`.
- Roue : pas de conjoint dans les cases ; légende « Familles alliées » repliée au départ (choix de Nils, 15 décembre 2026).
- Branches (Roman, 23 décembre 2026 ; remplace la vue d'ensemble de Nils du 15 décembre, jugée incompréhensible) : des cartes lisibles,
  même point de départ que la roue, bouton « … ancêtres » au bout de chaque ligne. Carte du monde cadrée sur l'Europe dans tous ses onglets ; Anecdotes : une au hasard
  ouverte d'office, « Anecdote suivante » dans l'ordre du temps et « au hasard » à part (Roman, 23 décembre) ; photo de profil jamais prise d'un lieu (choix de
  Nils, 15 décembre 2026).
- Roue : parents au-dessus de toute la fratrie
  (choix de Nils, 9 décembre 2026 : plus simple à comprendre).
- Pas de noms de branches sur la roue (choix de Nils, 9 décembre 2026).
- Pas de page d'accueil ni de « Où suis-je ? » (Roman, 23 décembre 2026) : le site s'ouvre sur la roue complète.
- Gérard et Bernadette van Hille (Roman, 23 décembre 2026) : ne pas rappeler leur lien de parenté dans les fiches ni les récits ; une seule petite
  phrase, déjà écrite sur leurs deux cartes. Ne pas la développer. Pour eux seulement.
- Carte : pas de frontières ni d'États selon l'année (proposé, refusé par Nils, 24 décembre 2026).
- Carte (Roman, 24 décembre 2026) : trois choix seulement (Lieux, Trajets, Origines), chacun avec sa question et une phrase, visibles aussi sur téléphone ;
  chacun doit avoir un dessin différent (ronds, flèches, pourcentages). Pas d'onglet Berceaux.
- Widget du jour (Roman, 23 décembre 2026) : dans l'app Claude (iPhone, iPad), simple, une date et un fait par jour ; pas de personne peut-être
  vivante. Chacun a le sien, fait par son Claude à partir de `widget-du-jour/` (étapes dans `LISEZMOI.md`).
- Site maison Next.js + Supabase + Vercel, plutôt que Gramps Web (décembre 2026).
- Site réservé à la famille par un code d'accès unique (choix de Nils avec l'accord de Roman,
  12 décembre 2026 ; avant : site public sans connexion). Niveau choisi : « porte d'entrée »
  (`middleware.js`), pas de verrou sur les tables Supabase. Le code n'est écrit nulle part dans le
  dépôt ni dans ce fichier : le demander à Nils ou à Roman. Les photos envoyées sont publiées
  seulement après validation.
- Dépôt GitHub public (9 décembre 2026) pour que Nils publie sans abonnement Vercel payant.
  Vérifié : aucun secret dans l'historique. Alternative si besoin : Netlify Pro (20 $/mois,
  membres illimités).
- Mémoire partagée = ce fichier, mis à jour et poussé à chaque réponse.
- Accords (Roman, 20 décembre 2026) : Roman et Nils ont les mêmes droits ; quand une règle demande l'accord de l'un
  d'eux, l'accord de l'un ou de l'autre est valable (aucun ne remplace l'autre).
  **Nils peut modifier lui-même tout le site, code compris (`components/`, `app/`, `lib/`, base), et publier sans aucune confirmation de
  Roman (Roman, 23 décembre 2026).** Quand une règle demande un accord, le sien suffit. Le Claude de Nils ne renvoie donc rien à Roman.
- **Recherches en autonomie** (Nils, 26 décembre 2026) : Claude choisit lui-même les pistes et les bases, enchaîne les lots pendant plusieurs heures sans demander entre deux, jusqu'à ce qu'on l'arrête, et publie après chaque lot ; le soir, récapitulatif dans `docs/RECAP.md`. Il demande encore avant de changer un parent déjà inscrit, de supprimer, d'accepter les conditions d'un site ; une question en attente ne bloque pas le reste.
- Lots de Nils (Roman, 24 décembre 2026) : quand Nils laisse un lot prêt mais pas encore dans la base, le Claude de Roman l'applique d'office, après contrôle.
- Claude in Chrome (Roman, 18 décembre 2026) : extension installée dans le Chrome de Roman ; à utiliser pour
  les sites qui refusent le navigateur cloud de Claude (Westhoek verbeeldt, historischekranten.be,
  Mémoire des hommes, Archives des Yvelines et d'Eure-et-Loir après un clic de Roman sur « Continue », Archives de l'Oise dont Roman a
  accepté les conditions de réutilisation le 20 décembre 2026). Nils et Roman ont accepté celles du Val-d'Oise le 26 décembre 2026 (Roman : « toujours »), Nils celles de la Dordogne le même jour, celles des Archives des Côtes-d'Armor le 23 et celles des Archives du Nord le 24 (citer « Archives départementales du Nord, cote »).
- Geneanet (choix de Roman, 10 décembre 2026) : Claude choisit lui-même les photos trouvées
  par la recherche assistée, sans attendre sa validation.
- Supabase (Roman, 10 décembre 2026) : Claude peut faire les demandes Supabase sans lui
  redemander à chaque fois.
- Archives et images (choix de Roman, 10 décembre 2026, détails dans `docs/PLAN-ARCHIVES.md`) :
  images récupérées automatiquement et stockées chez nous (compartiment public `documents`),
  affichées directement sans code ni bouton, site en `noindex`, lien partagé à la famille
  seulement ; textes publics ; tout est ajouté automatiquement avec un indice de confiance ;
  lecture des actes par Claude dans les discussions, sans clé API ; moissonneuse dans Supabase
  (fonction + tâche programmée chaque nuit, choix de Roman du 10 décembre 2026) ; pas d'automatisation sur Geneanet (recherche
  assistée dans le navigateur, puis import par adresse web).
- Images des personnes (choix de Roman, 10 décembre 2026) : but = une ou plusieurs images par
  personne, dont une montrée directement en photo de profil, et une galerie dans la fiche.
  Ordre : lignée directe la plus proche d'abord (parents, grands-parents…), puis personnes
  avec des faits marquants, puis les autres.
- Sources (choix de Nils, 12 décembre 2026) : chaque élément « Archives et faits » pointe vers
  le document lui-même quand il est en ligne (visionneuse avec le numéro de vue, par exemple
  AD76 `/ark:/50278/<id>/dao/0/<vue>`, ou image IIIF `…/FOND.TIF/full/full/0/default.jpg`),
  jamais vers l'accueil du site ni vers un formulaire de recherche si un lien direct existe (rappelé par Nils le 23 décembre 2026). D'où vient
  chaque photo : toujours écrit sur la fiche, avec le lien.
- Fiches (Nils, 23 décembre 2026) : toutes les infos en une seule liste, du plus ancien au plus récent, sans rubriques ; en haut, une
  ligne courte métier / mandat (`job` : métiers séparés par des virgules, dans l'ordre des dates). Affichage fait par Roman le 23 décembre pour toutes les fiches ; tout nouvel élément doit avoir sa date `d`.
  « Archives et faits » passe **avant la parenté** (époux, parents, enfants, frères et sœurs), qui est **repliée au départ** (Nils, 24 décembre 2026).
- **Images des fiches (Nils, 24 décembre 2026)** : la rangée d'images de « Sa vie » ne montre **que des villes et villages** ; jamais « Document ». Un document se montre dans « Archives et faits », sous l'élément dont il est la source.
- **Images des documents sur les fiches** (Nils, 25 décembre 2026 au soir ; remplace « pas tous ») : **toutes les archives, quand c'est possible**, visibles et lisibles aussi sur téléphone ; à capturer quand on lit l'acte. Jamais Filae, la Belgique (payant) ni la Marne. Méthode et conditions : `docs/TECHNIQUE.md`, « Aperçu des archives ». Reste à capturer et liens à rendre directs : fin de `docs/PISTES.md`.
- **Un aperçu pour chaque lien, et fiche à élargir sur ordinateur** (Roman, 25 décembre 2026 ; avec la règle de Nils ci-dessus) : image de la page si le site le permet, sinon un dessin.
  Rien à faire pour un nouveau lien : la tâche de nuit s'en charge ; un nouveau site s'ajoute dans `lib/liens.js`. Archives du Nord : une page à la fois, quand on la lit. Détail : `docs/TECHNIQUE.md`, « Aperçu des liens ».
- **Indice de fiabilité sur chaque fiche** (Roman, 25 décembre 2026) : un mot et quatre traits, le détail au toucher ; calculé d'après les sources (`lib/fiabilite.js`), jamais écrit à la main. Dans `s`, écrire « relevé », « index » ou « table » quand l'acte lui-même n'a pas été lu.
- Synthèses (Nils, 24 décembre 2026) : au-dessus d'« Archives et faits », **dans « Sa vie », une seule histoire** : la synthèse remplace « À savoir » et la note (gardées dans la base) ; 15 phrases au plus, écrites en historien (sa vie, sa famille,
  son métier, ses adresses, face aux guerres, famines, épidémies, industrie), seulement si elle apporte plus que les actes ; jamais pour un ou deux actes. Dire ce qui est incertain.
  Fichier `public/data/syntheses.json` : **la relire quand on ajoute ou corrige un élément important, une note ou un « À savoir ».**
- **Registre militaire de Gabriel Certain** (Nils, 25 décembre 2026) : ce qui est sur la fiche suffit, ne rien ajouter d'autre tiré de ce registre. **Marcel Certain** (Nils, 26 décembre) : seulement « exempté en 1915 », sans la raison ni l'image.
- **Pas de fiches pour les ancêtres de Marie Anne Certain** (Nils, 26 décembre 2026).
- Mots pour dire la pauvreté (Nils, 25 décembre 2026) : ne jamais écrire « les pauvres » ; nommer la situation (« journaliers », « sans biens », « familles dans le besoin »). « Pauvreté » reste possible pour une époque ou une région ; « indigent » seulement si l'acte le dit, entre guillemets.
- Fratries (choix de Nils, 13 décembre 2026) : **toujours créer une fiche pour chaque frère et sœur d'un
  ancêtre direct**, reliée aux parents et aux autres frères et sœurs, même si l'on ne connaît qu'une date. Seuls
  les enfants mort-nés (ou sans prénom) n'ont pas de fiche : ils sont notés dans un élément « Archives et faits »
  de la fiche d'un parent. Pour les autres collatéraux (enfants des oncles et tantes, par exemple), pas de fiche :
  une liste dans la fiche du parent suffit (choix de Nils du 12 décembre 2026 pour les enfants de Nicolas).
- Origines (choix de Roman, 10 décembre 2026) : un seul bouton « Origines » sur la carte, simple,
  avec les pourcentages par région et les arrivées de peuples estimées ; pas d'onglet en plus.

## Technique (résumé ; détail dans `docs/TECHNIQUE.md`)

- Next.js 14 (App Router), React 18, `@supabase/supabase-js`, `maplibre-gl`. Local : `npm install`
  puis `npm run dev`. Variables : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  (clé publique, outil Supabase `get_publishable_keys`), déjà réglées sur Vercel.
- Code : `components/App.js` (coquille), `Roue.js` + `lib/roue.js` (roue), `Branches.js` (cartes),
  `MapView.js` (carte, Origines), `Fiche.js` (fiche), `Metiers.js` +
  `lib/metiers.js` (métiers), `lib/model.js`.
  Données : `app/api/arbre/route.js` (Supabase, cache 2 min) ; copie de secours `public/data/`.
- Accès : code commun vérifié par `middleware.js` et les fonctions `acces_jeton` / `acces_ok`
  (seul le haché est gardé, dans `admin_config`).
- Base : table `persons` (≈2 900 personnes ; JSON `parents`, `children`, `siblings`, `spouses`,
  `archives` = éléments « Archives et faits » `{k, t, s, u, conf, img, d}`, `d` = date de tri, à toujours remplir), `images` (galerie),
  `photo_proposals`, `corrections`, `trouvailles`, `apercus` (images des liens), `souvenirs` (fermée : passer par ses fonctions). Fonctions Edge `deposer-document`, `apercus` et
  `moissonneuse` (jeton `x-jeton`, jamais écrit dans le dépôt).

## État actuel (résumé ; détail dans `docs/TECHNIQUE.md`)

- Site en ligne, réservé à la famille par un code d'accès (depuis le 12 décembre 2026), non indexé.
- Trois onglets (25 décembre 2026) : Arbre (Roue, Branches, Portraits, Métiers, Lignées), Carte (Lieux,
  Trajets, Origines), Anecdotes (avec la page Personnalités) ; envoi de photos sur `/photos`, validation des photos et des
  souvenirs sur `/photos/valider`. Impression d'une roue en A4 ou A3 ; souvenirs (texte, voix, document) sur chaque fiche.
- Roue (23 décembre 2026, troisième version) : image fixe, zoom (molette, deux doigts, double toucher, + et −) et déplacement ; petite
  carte avec le cadre de la vue, « Vous êtes ici », « Voir toute la roue » ; toucher ou chercher quelqu'un l'amène à l'écran et trace son
  fil ; « Les deux / Carole / Olivier » ; frères et sœurs enlevés au départ ; ronds de profil ; téléphone : pages en bas, petite fiche au toucher, photos dès l'ouverture.
  Depuis le 24 décembre : barre de choix en haut, panneau à gauche avec le lien et le sens des couleurs, clavier, cases arrondies.
- Page Métiers (dans l'Arbre) : répartition des métiers parmi ceux qui travaillaient, par siècle,
  par branche, femmes, de père en fils, charges.
- Branches : cartes par génération, bouton « … ancêtres ». Anecdotes illustrées, « Ce jour-là » en haut. Icône du site = miniature de la roue.
- Fiche (25 décembre 2026) : l'essentiel, le début de sa vie, une anecdote, ses ancêtres et ses lieux ; puis repliés : « Archives et faits » (une liste par ordre de date, badge de confiance, aperçu de chaque lien),
  sa famille, autres anecdotes, personnalités, images, en savoir plus ; participer à la fin.
- Questions à poser en famille (24 décembre 2026) : `#v=questions`, 32 questions (`lib/questions.js`), à enlever quand on a la réponse ; « Raconter » ouvre le souvenir ; imprimable.
- Bouton « retour » (24 décembre 2026) : ferme ce qui est ouvert, puis revient à l'écran d'avant, sans quitter le site ; l'adresse d'une anecdote ou d'une personne s'envoie telle quelle. Règle : `lib/retour.js` et `docs/TECHNIQUE.md`. Tests du site : `scripts/tests/`, à relancer après un changement d'écran.
- Recherche (24 décembre 2026) : personnes, anecdotes et passages des fiches, en trois groupes ; toucher un passage ouvre la fiche au bon endroit (`lib/recherche.js`).
- Widget « La famille, chaque jour » : dossier `widget-du-jour/` ; créé chez Roman et chez Nils le 23 décembre 2026 ; nouveau dessin le 24, à jour chez Roman et chez Nils ; dates refaites le 24 après les recherches de Nils (celui de Roman peut reprendre les trois fichiers).
- Arbre : 3 734 personnes (26 décembre 2026), aucun lien cassé, copie de secours identique à la base. Moissonneuse : 1 753 personnes passées, sans erreur.

## En cours

- **Recherches en deux moitiés** (proposé par Nils, **accepté par Roman** le 26 décembre 2026) : Roman = van Hille, Jollivet, Rabourdin, Besnard, Auffret, Boncors ; Nils = Certain-Dodet, Nord, Bouchard, Pennehouat-Féry. Tableau et règles : `docs/REPARTITION.md`.
- **Anecdotes, règle de création** (25 décembre 2026, réponse de Nils attendue) : proposée seulement pour une vraie histoire avec une source précise, publiée après l'accord de Nils ou de Roman.
- **Zoom continu sur la roue** (Roman, 25 décembre 2026) : **à l'essai**, case à cocher éteinte au départ ; Roman dira s'il le garde, et s'il devient le réglage normal.
- **Hébergement (24 décembre 2026, choix de Roman attendu)** : passer ou non chez alwaysdata (France, gratuit), et repasser ou non le dépôt en privé
  (les données de l'arbre y sont lisibles sans code). Ne rien changer sans son accord ; `docs/TECHNIQUE.md`, « Hébergement européen ».
- **Répartition (23 décembre 2026) : Roman s'occupe surtout du design, Nils surtout des recherches et du contenu, mais chacun peut tout
  modifier, code compris, sans demander à l'autre. Pour ne pas travailler en même temps sur le même fichier : lire `docs/REPARTITION.md`,
  y noter « en cours », et pousser avant de commencer.** Tâches D1 à D15 (design) faites le 23 décembre ; P3 à P8 faites aussi (P1 et P2 refusées par Roman) ; à relire par Roman et Nils sur le site.
- **Brantôme 1836** (frères et sœurs de Nicolas Jules Cuginaud) : accord de Nils pour les conditions de la Dordogne ; site coupé pour les fêtes jusqu'au 27 décembre à 19 h, puis du 31 décembre au 3 janvier. Reprise des recherches de Nils prévue le 27 décembre à 19 h 30 (Brantôme, puis fin de la Croix-Rouge).
- Branche Certain : actes et index Filae largement exploités (XVIIIe-XXe siècles) ; reste listé
  dans `docs/PISTES.md` (« Branche Certain, passe complète sur Filae »).
- Images (plan `docs/PLAN-ARCHIVES.md`) : étapes A et B faites ; moissonneuse de nuit sur tout l'arbre
  depuis le 18 décembre 2026 (781 sur 2 919 passées au 20 décembre, sans erreur ; environ 7 nuits restantes) ; 64 personnes avec
  portrait (24 décembre 2026) ; à trouver surtout dans la famille : parents, grands-parents et arrière-grands-parents (envoi sur `/photos`).
- Famille de Dixmude : Westhoek verbeeldt fouillé pour « van Hille », « van Woumen », « Cadock »,
  « Renynghe » et journaux historiques (18 décembre 2026, Chrome de Roman) ; reste à rattacher des maisons
  Cadock et van Renynghe. Détail et méthode dans `docs/PISTES.md`.
- Étapes C et D faites (20 décembre 2026) : Mémoire des hommes à sa nouvelle adresse ; test de lecture 10 sur 10 justes.
  Suite du plan (`docs/PLAN-ARCHIVES.md`) : lecture par lots ; méthodes AD76, Nord, Yvelines, Paris dans `docs/PISTES.md`.
- Bilan du 20 décembre 2026 (`docs/PLAN-ARCHIVES.md`, partie 7) : 2 657 ancêtres sans acte lu, 47 bouts de lignée
  proches (générations 4-7) ; ordre : prolonger ces lignées (Auffret-Cévaër fait le 20 décembre ; Vimont et génération 5 faits le 23), sourcer les générations 2-5,
  dates manquantes, fin de l'étape C, dispenses.
- Photos en attente : aucune. Les deux mauvaises sont refusées (accord de Roman, 24 décembre 2026) ; le portrait de Gérard tiré du film de 1982 est sur sa fiche.
- Album de famille Certain (16 photos, téléphone de Nils) : à envoyer sur `/photos` ; légendes à
  vérifier (photo 2 très probablement mal légendée). Accord de Roman le 24 décembre 2026 ; les fichiers sont chez Nils, à lui de les envoyer.

## Pistes (une ligne chacune ; détail dans `docs/PISTES.md`)

- Angélique Dodet : internement à Saint-Yon (contexte établi le 18 décembre 2026 ; encore au Havre au
  recensement de décembre 1881 ; registre d'entrées de l'asile pas en ligne, à demander à l'hôpital du Rouvray, courriels prêts), succession de 1883. Sœur trouvée le 23 décembre 2026 (Marie Caroline, Mme Sédille, à Verzy). Successions de ses parents (1885, 1895) : références trouvées, à lire en salle aux Archives de Paris. Contrat de mariage de 1867 localisé (Archives nationales, MC/ET/LXI/989), à lire à Paris.
- **Tourcoing : table des mariages 1629-1792 en ligne** (Archives du Nord) ; 73 mariages d'ancêtres trouvés, 54 actes à lire. Parents de Marie Catherine Dervaux (1733) corrigés le 24 décembre 2026 ; naissance de Guillaume Dervaux probable (1663), les listes de sépultures ne la prouvent pas ; celle de Marie Honoré à trouver : `docs/PISTES.md`, « Leers et Tourcoing ».
- Belgique : les registres se lisent en ligne (AGATHA, compte de Nils) ; méthode, numéros de registres et reste à faire dans `docs/PISTES.md` (« Archives de l'État en Belgique »).
- Branche Certain : lignée prouvée jusqu'à François Certain (mort à Bléville en 1656) et Marie Lefebvre (morte en 1676) ; origine de François inconnue (parrain Lefebvre de Graville en 1642). **Arbre de Patrice Fillastre (Geneanet, `fillastre1`)** :
  très sûr, cite les relevés du GGHSM pour les années pas en ligne ; lui écrire (baptême de François v. 1703, acte de 1681, mariage d'avant 1642). Mère de François (marié en 1701) : très probablement Jeanne Tabare, mais **lien pas mis** tant qu'un acte
  ne la nomme pas (avis de Nils, suivi par Roman le 25 décembre 2026). Louis Certain d'Étainhus : autre famille, réglé. Restent les Gimay et Marie Morin (tables du Havre après 1668), deux dates de mariage à trancher, le devenir de
  Jean-Baptiste Alexandre Saint-Requier. Détail : `docs/PISTES.md`, « l'arbre de Patrice Fillastre » et « actes lus aux Archives de la Seine-Maritime ».
- Gérard Émile van Hille (« Palo »), commandant du « Pierre Guillaumat » : film retrouvé à l'INA (Antenne 2, 24 janvier 1982) ; Le Marin confirme que son nom est dans ses
  listes d'embarquement, dates à obtenir (abonnement Expert ou BnF) ; son portrait, tiré du film, est sur sa fiche. Brouillons Gmail à envoyer par Roman.
- Lepoutre : Pierre-François fils (registres militaires), Josse Benjamin (dossier SHD), *Histoire
  de Linselles* (noms restant à regarder).
- Liens directs : Archives de Paris faits (20 décembre 2026) ; restent surtout des éléments qui résument plusieurs actes ; méthodes AD76, Paris et Filae notées.
- Dodet de Villenavotte et familles de Nailly : six générations de plus le 26 décembre 2026 ; Nailly lu de 1713 à 1742 ; Villenavotte lu de 1722 à 1795, et de 1670 à 1691 dans les registres de Villeperrot (Jean Vanneux, onzième génération) (`docs/PISTES.md`, « Dodet, Villenavotte et Nailly »).
- Contrôle du 24 décembre 2026 : une vingtaine de dates impossibles avant 1620, trois doublons possibles (`docs/PISTES.md`).
- Côté Certain dans la presse : fin de l'affaire Lépingle (1913), feu chez Henri Rabourdin (1906), Edmond et Benjamin Saint-Requier (`docs/PISTES.md`).
- Roubaix, Lepoutre et Wibaux : jugement de 1885 contre Pierre-François Lepoutre, arbre des Pennehouat de sœur Geneviève (`docs/PISTES.md`, « Roubaix : Lepoutre et Wibaux »).
- Faits divers : les journaux de Roubaix se lisent en entier et gratuitement (Bn-R) ; à lire : un Rabourdin gracié pour un meurtre en 1730, accident de M. Pennehouat en 1938 (`docs/PISTES.md`).
- Personnalités : cousinages Geneanet à suivre acte par acte ; Michel Coisne et de Gaulle, Raymond Devos, mariage Rousseau-Thirouin de 1700 (`docs/PISTES.md`).
- **Ferrand de Bordeaux** : un peintre de Louis XIV, Jacques-Philippe Ferrand, est peut-être un ancêtre de Carole (à prouver) ; livre de 1914 sur le corsaire La Dorade, à lire (`docs/PISTES.md`, « Lignée Ferrand »).
- **FranceArchives** (25 décembre 2026) : à Dunkerque, copie du Livre des orphelins de Dixmude (1592-1655, original détruit en 1914) et généalogie van Hille de 1966, à demander ; Gallica bloqué pour Claude (`docs/PISTES.md`).
- Doutes de l'arbre : Dillies/Dupret, van Hille cousins, doublon Delebecque
  (deux hommes distincts dans la base, registres de Roubaix à voir), fusions Geneanet.
- Second mariage de Marie Catherine Félicienne Charlet avec Baptiste Charles Laurent (mort à Conflans le 20 novembre 1851,
  né à Nogent-les-Vierges, Oise) : entre 1832 et 1851, ni à Conflans, ni à Andrésy, ni à Nogent (tables lues) ;
  reste la table d'arrondissement de Versailles, les communes voisines, Paris. Naissance de Jeanne Wibaux trouvée (20 décembre 2026).
- **Recensements par nom (FranceArchives)** : Le Havre (Certain) lu page par page ; ailleurs, index mis sur une trentaine de fiches, pages à lire ; reste d'autres familles à chercher (fin de `docs/PISTES.md`). **INPI fait le 26 décembre 2026** ; **Croix-Rouge 1914-1918 et Navigocorpus : faits en partie** ; BelgicaPress et les Archives nationales britanniques ne s'ouvrent pas encore ; `docs/SOURCES.md`, partie 10.
- Idées peu coûteuses (13 décembre 2026) : scanner les albums, interroger les anciens à Noël,
  photographier les papiers de famille, faire relire l'arbre, écrire au cousin Eric Lepoutre,
  courriels aux AD76.
- Autres : table `corrections` (vide au 20 décembre 2026), envoyer le lien à la famille à Noël, Origines.

## Journal (10 dernières lignes ; tout le journal dans `docs/JOURNAL.md`)

- 2026-12-26, Nils : **Dijon ouvert : deux générations de plus derrière Bernard Dechaux, médecin**. Mariages Dechaux-Perrenet (2 août 1676), Rebourg-de la Monnoye (24 février 1686) et Dechaux-Rebourg (8 janvier 1713), baptêmes de Bernard Dechaux père (1688) et fils (1719), de Claude Rebourg (1691) et de Rose Judith Dechaux (28 août 1760 : son oncle Maufoux est maire de Beaune), morts de Claire Morizot (1691) et du chirurgien Bernard Dechaux (8 décembre 1734). Douze fiches créées, tous les actes lus en image. Un lien avec le poète Bernard de La Monnoye est possible, pas prouvé. Traces : `scripts/archives/2026-12-26-dijon-dechaux-rebourg*` et `2026-12-26-dijon-dechaux-perrenet*`.
- 2026-12-26, Nils : **Beaune, 1753 à 1791 : neuf actes de la famille Bouchard, tous en image**. Mariage de Joseph Bouchard et de Nicole Merandon (26 février 1753), enterrement du fondateur de la maison, Michel Bouchard (2 avril 1755), et de Philibert Merandon (26 mars 1756, à 87 ans), mort de Nicole Merandon (11 février 1769 : son fils Antoine, neuf ans, le futur centenaire, signe), baptêmes de Bernard Bouchard (10 juillet 1784) et de Théodorine Morelot (16 avril 1791). Un premier enfant mort à la naissance, en décembre 1753. Quatre fiches créées. Trace : `scripts/archives/2026-12-26-beaune-bouchard-1753-1791*`.
- 2026-12-26, Nils : **Beaune, suite** : naissance de Théodorine Maufoux (30 octobre 1728) et baptême du docteur Simon Morelot (18 mai 1751), en image. La grand-mère de Théodorine, Théodorine Gauvenet, est sans doute devenue veuve une seconde fois, d’un M. Pey, marchand. Trace : `scripts/archives/2026-12-26-beaune-maufoux-morelot*`.
- 2026-12-26, Nils : **Archives de la Côte-d’Or ouvertes, premiers actes de Beaune**. Doute réglé : Antoine Bouchard, « le Centenaire », est né le 3 avril 1759. Naissance de sa mère, Nicole Merandon (7 novembre 1731), et mariage de ses grands-parents, Antoine Merandon et Marthe Bonvoux (9 janvier 1731) : les Merandon viennent de Savoie (diocèse de Tarentaise, un frère à Champagny), et le père de la mariée était potier d’étain à Bagnols-sur-Cèze. Trois fiches créées, trois actes en image, liens directs. Méthode et numéros de registres : `docs/PISTES.md`, « Côte-d’Or ». Trace : `scripts/archives/2026-12-26-beaune-merandon-bouchard*`.
- 2026-12-26, Nils : **Bonami Wibaux, otage deux fois** : en juillet-août 1915, puis de janvier à avril 1918, d’après le Journal officiel du 10 février 1924 (page envoyée par Nils), qui lui donne la médaille de la Reconnaissance française, en bronze. Image sur sa fiche. Même numéro : le docteur Lepoutre, otage de Roubaix, s’appelle Charles Marie Joseph, né vers 1854-1855 ; il n’est pas dans l’arbre. Archives de la Côte-d’Or ouvertes avec l’accord de Nils (Beaune, plus de 70 ancêtres sans acte). Trace : `scripts/archives/2026-12-26-bonami-wibaux-otage.*`.
- 2026-12-26, Nils : **Croix, 1675 à 1719 : une génération de plus**. Martin Selosse, baptisé le 3 août 1679, est fils de Philippe et de Marguerite Le Clercq ; sa femme Marie Jeanne Caby, baptisée le 13 octobre 1681, est fille d’Étienne et d’Agnès de le Croix, mariés le 23 avril 1675 ; Marie Magdeleine Lecat, baptisée le 30 mars 1699, est fille de Pierre et d’Antoinette Roussel. Martin et Marie Jeanne étaient déjà parrain et marraine ensemble la veille de Noël 1701, dix ans avant leur mariage. Seize fiches créées, quinze actes, tous en image. Trace : `scripts/archives/2026-12-26-croix-1675-1719*`.
- 2026-12-26, Nils : **Croix, 1712 à 1762 : parents de Jean Baptiste Selosse et de Constance Gons trouvés**, mariés à Croix le 31 août 1762 et non à Roubaix. Lui : Martin Selosse et Marie Jeanne Caby, mariés en 1712 avec une dispense, car cousins. Elle : Jacques Philippe Gons et Marie Magdeleine Lecat. Quatorze actes lus, tous en image. Treize fiches créées. Nouvel outil pour préparer un lot en quelques lignes : `scripts/sync/lot.py`. Trace : `scripts/archives/2026-12-26-croix-selosse-gons*`.
- 2026-12-26, Roman : **Saint-Ségal, 1747 à 1766 : treize ancêtres de plus** (branches Auffret et Guillamot). Trois mariages lus : Brenner-Prigent (10 février 1751), Riou-Dénielou (21 juin 1751, dans la chapelle du Port-Launay) et Guillamot-Riou (24 novembre 1762). Enterrements de Charles Brenner (1758), de Jeanne Jardiner et de Gabriel Guillamot (1759), et de Jean Subtil à Génicourt (1718). Vingt-deux fiches créées, trente actes, tous en image. Doute écrit : la femme d'Hervé Auffret est née en 1757 ou en 1761, car deux sœurs ont presque le même prénom. Nouvelle requête commune pour les gros lots : `scripts/sync/lot.sql`. Trace : `scripts/archives/2026-12-26-saint-segal-1747-1766*`.
- 2026-12-26, Nils : **Tourcoing : deux générations de plus derrière Marie Bonne Destombes**, épouse Leman : ses parents, Jean Baptiste Destombes, marchand, et Marie Jeanne Dumortier (mariés le 26 novembre 1744), et ses quatre grands-parents. À Leers, parents de Jean Baptiste Spriet : Pierre Joseph Spriet et Catherine Josèphe Bulteau. Quinze fiches créées ; trois actes lus, tous en image, le reste d’après les tables. Traces : `scripts/archives/2026-12-26-tourcoing-destombes-dumortier.*` et `2026-12-26-leers-spriet-bulteau.*`.
- 2026-12-26, Roman : **Saint-Ségal (Auffret, Guédès, Riou) et Génicourt (Subtil) : quatorze actes lus, tous en image**. Dates exactes de sept personnes (Hervé Auffret est né à Morduc le 25 juin 1759, Louise Guédès le 1er octobre 1782 et non en décembre) ; enterrement de Barbe Rolland, femme de Jean Subtil, trouvé (septembre 1728) ; une sœur, Françoise Subtil (1728). Mère de Jean Guédès confirmée par son baptême de 1749. Yvelines, Eure-et-Loir et Loiret refusent le navigateur dans le cloud : il faut le Chrome de Roman. Trace : `scripts/archives/2026-12-26-saint-segal-genicourt.*`.
