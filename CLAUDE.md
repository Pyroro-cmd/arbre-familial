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

- **« i » doré** (Roman, 24 décembre 2026 ; remplace en partie le choix de Nils du 9 décembre, « pas de pastilles sur la roue ») : seulement pour un **récit** qui parle de
  la personne, jamais pour « à savoir ». Lettre jaune sur rond bleu nuit, dès que la case est assez grande ; ne cache jamais le nom ni la photo, ouvre le récit au clic, avec un retour à la personne. Pas à l'impression.
- **Étoile jaune = personnalité connue liée** (Roman, 24 décembre 2026) : sur les cartes et la fiche, **pas sur la roue** ; dire le lien vu depuis le proche et s'il est sûr ; les personnalités vivantes sont acceptées. Liste : `lib/personnalites.js`.
  Images (champ `img`) : peinture, gravure, buste, statue, armoiries, tombe ou objet libre de droits, avec auteur et licence ; Claude n'ajoute pas de photo trouvée sur internet, une photo se met à la main par Roman ou Nils.
- Roue (Roman, 23 décembre 2026 ; remplace les règles de taille de Nils du 15 décembre) : **une image fixe, comme une carte** : on
  zoome et on déplace l'écran, rien ne change de place. **Ne pas revenir au zoom qui change de personne au centre ni aux étiquettes
  « parents de … »** (essayés et refusés : « on ne sait jamais où on est »). **Roue complète à l'ouverture** ; cases de même taille sur un
  même cercle, qui rapetissent peu à peu d'une génération à la suivante (les branches lointaines doivent rester grandes) ; père et mère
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
- Pas de dessin ancien (Roman, 23 décembre 2026 : retiré, pas pertinent). Téléphone : une seule barre et un menu, panneaux repliés.
- Roue : pas de conjoint dans les cases ; légende « Familles alliées » repliée au départ (choix de Nils, 15 décembre 2026).
- Branches (Roman, 23 décembre 2026 ; remplace la vue d'ensemble de Nils du 15 décembre, jugée incompréhensible) : des cartes lisibles,
  même point de départ que la roue, bouton « … ancêtres » au bout de chaque ligne. Carte du monde cadrée sur l'Europe dans tous ses onglets ; Récits : un récit au hasard
  ouvert d'office, « Récit suivant » dans l'ordre du temps et « au hasard » à part (Roman, 23 décembre) ; photo de profil jamais prise d'un lieu (choix de
  Nils, 15 décembre 2026).
- Roue : parents au-dessus de toute la fratrie
  (choix de Nils, 9 décembre 2026 : plus simple à comprendre).
- Pas de noms de branches sur la roue (choix de Nils, 9 décembre 2026).
- Pas de page d'accueil ni de « Où suis-je ? » (Roman, 23 décembre 2026) : le site s'ouvre sur la roue complète.
- Gérard et Bernadette van Hille (Roman, 23 décembre 2026) : ne pas rappeler leur lien de parenté dans les fiches ni les récits ; une seule petite
  phrase, déjà écrite sur leurs deux cartes. Ne pas la développer. Pour eux seulement.
- Carte (Roman, 24 décembre 2026) : trois choix seulement (Lieux, Trajets, Origines), chacun avec sa question et une phrase, visibles aussi sur téléphone ;
  chacun doit avoir un dessin différent (ronds, flèches, pourcentages). Pas d'onglet Berceaux. Menu du téléphone : court, une ligne par page.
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
- Lots de Nils (Roman, 24 décembre 2026) : quand Nils laisse un lot prêt mais pas encore dans la base, le Claude de Roman l'applique d'office, après contrôle.
- Claude in Chrome (Roman, 18 décembre 2026) : extension installée dans le Chrome de Roman ; à utiliser pour
  les sites qui refusent le navigateur cloud de Claude (Westhoek verbeeldt, historischekranten.be,
  Mémoire des hommes, Archives des Yvelines et d'Eure-et-Loir après un clic de Roman sur « Continue », Archives de l'Oise dont Roman a
  accepté les conditions de réutilisation le 20 décembre 2026). Nils a accepté celles des Archives des Côtes-d'Armor le 23 décembre 2026 et celles des Archives du Nord le 24 (citer « Archives départementales du Nord, cote »).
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
  « Archives et faits » passe **avant la parenté** (époux, parents, enfants, frères et sœurs).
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
  `photo_proposals`, `corrections`, `trouvailles`, `souvenirs` (fermée : passer par ses fonctions). Fonctions Edge `deposer-document` et
  `moissonneuse` (jeton `x-jeton`, jamais écrit dans le dépôt).

## État actuel (résumé ; détail dans `docs/TECHNIQUE.md`)

- Site en ligne, réservé à la famille par un code d'accès (depuis le 12 décembre 2026), non indexé.
- Quatre onglets (23 décembre 2026) : Arbre (Roue, Branches, Portraits, Lignées, Constellation), Carte (Lieux,
  Trajets, Origines), Métiers, Récits ; envoi de photos sur `/photos`, validation des photos et des
  souvenirs sur `/photos/valider`. Impression d'une roue en A4 ou A3 ; souvenirs (texte, voix, document) sur chaque fiche.
- Roue (23 décembre 2026, troisième version) : image fixe, zoom (molette, deux doigts, double toucher, + et −) et déplacement ; petite
  carte avec le cadre de la vue, « Vous êtes ici », « Voir toute la roue » ; toucher ou chercher quelqu'un l'amène à l'écran et trace son
  fil ; « Les deux / Carole / Olivier » ; frères et sœurs enlevés au départ ; ronds de profil ; téléphone : carte courte au toucher, menu unique.
  Depuis le 24 décembre : barre de choix en haut, panneau à gauche avec le lien et le sens des couleurs, clavier, cases arrondies.
- Onglet Métiers (18 décembre 2026) : répartition des métiers parmi ceux qui travaillaient, par siècle,
  par branche, femmes, de père en fils, charges.
- Branches : cartes par génération, bouton « … ancêtres ». Récits illustrés, « Ce jour-là » en haut. Icône du site = miniature de la roue.
- Fiche : photo de profil et galerie (portraits, documents, lieux), « Archives et faits » en une liste par ordre de date, ligne métier / mandat en haut,
  badge de confiance et lien direct vers le document, signalement d'erreur.
- Questions à poser en famille (24 décembre 2026) : `#v=questions`, 32 questions (`lib/questions.js`), à enlever quand on a la réponse ; « Raconter » ouvre le souvenir ; imprimable.
- Recherche (24 décembre 2026) : personnes, récits et passages des fiches, en trois groupes ; toucher un passage ouvre la fiche au bon endroit (`lib/recherche.js`).
- Widget « La famille, chaque jour » : dossier `widget-du-jour/` ; créé chez Roman et chez Nils le 23 décembre 2026 ; nouveau dessin le 24, à jour chez Roman et chez Nils ; dates refaites le 24 après les recherches de Nils (celui de Roman peut reprendre les trois fichiers).
- Arbre : 3 412 personnes (24 décembre 2026), aucun lien cassé, copie de secours identique à la base. Moissonneuse : 1 753 personnes passées, sans erreur.

## En cours

- **Hébergement (24 décembre 2026, choix de Roman attendu)** : passer ou non chez alwaysdata (France, gratuit), et repasser ou non le dépôt en privé
  (les données de l'arbre y sont lisibles sans code). Ne rien changer sans son accord ; `docs/TECHNIQUE.md`, « Hébergement européen ».
- **Répartition (23 décembre 2026) : Roman s'occupe surtout du design, Nils surtout des recherches et du contenu, mais chacun peut tout
  modifier, code compris, sans demander à l'autre. Pour ne pas travailler en même temps sur le même fichier : lire `docs/REPARTITION.md`,
  y noter « en cours », et pousser avant de commencer.** Tâches D1 à D15 (design) faites le 23 décembre ; P3 à P8 faites aussi (P1 et P2 refusées par Roman) ; à relire par Roman et Nils sur le site.
- Branche Certain : actes et index Filae largement exploités (XVIIIe-XXe siècles) ; reste listé
  dans `docs/PISTES.md` (« Branche Certain, passe complète sur Filae »).
- Images (plan `docs/PLAN-ARCHIVES.md`) : étapes A et B faites ; moissonneuse de nuit sur tout l'arbre
  depuis le 18 décembre 2026 (781 sur 2 919 passées au 20 décembre, sans erreur ; environ 7 nuits restantes) ; 63 personnes avec
  portrait (23 décembre 2026) ; à trouver surtout dans la famille : parents, grands-parents et arrière-grands-parents (envoi sur `/photos`).
- Famille de Dixmude : Westhoek verbeeldt fouillé pour « van Hille », « van Woumen », « Cadock »,
  « Renynghe » et journaux historiques (18 décembre 2026, Chrome de Roman) ; reste à rattacher des maisons
  Cadock et van Renynghe. Détail et méthode dans `docs/PISTES.md`.
- Étapes C et D faites (20 décembre 2026) : Mémoire des hommes à sa nouvelle adresse ; test de lecture 10 sur 10 justes.
  Suite du plan (`docs/PLAN-ARCHIVES.md`) : lecture par lots ; méthodes AD76, Nord, Yvelines, Paris dans `docs/PISTES.md`.
- Bilan du 20 décembre 2026 (`docs/PLAN-ARCHIVES.md`, partie 7) : 2 657 ancêtres sans acte lu, 47 bouts de lignée
  proches (générations 4-7) ; ordre : prolonger ces lignées (Auffret-Cévaër fait le 20 décembre ; Vimont et génération 5 faits le 23), sourcer les générations 2-5,
  dates manquantes, fin de l'étape C, dispenses. 1 photo en attente de validation.
- Album de famille Certain (16 photos, téléphone de Nils) : à envoyer sur `/photos` ; légendes à
  vérifier (photo 2 très probablement mal légendée). Accord de Roman le 24 décembre 2026 ; les fichiers sont chez Nils, à lui de les envoyer.

## Pistes (une ligne chacune ; détail dans `docs/PISTES.md`)

- Angélique Dodet : internement à Saint-Yon (contexte établi le 18 décembre 2026 ; encore au Havre au
  recensement de décembre 1881 ; registre d'entrées de l'asile pas en ligne, à demander à l'hôpital du Rouvray, courriels prêts), succession de 1883. Sœur trouvée le 23 décembre 2026 (Marie Caroline, Mme Sédille, à Verzy). Successions de ses parents (1885, 1895) : références trouvées, à lire en salle aux Archives de Paris. Contrat de mariage de 1867 localisé (Archives nationales, MC/ET/LXI/989), à lire à Paris.
- **Tourcoing : table des mariages 1629-1792 en ligne** (Archives du Nord) ; 73 mariages d'ancêtres trouvés, 54 actes à lire. Parents de Marie Catherine Dervaux (1733) corrigés le 24 décembre 2026 ; naissance de Guillaume Dervaux probable (1663), à prouver ; celle de Marie Honoré à trouver : `docs/PISTES.md`, « Leers et Tourcoing ».
- Belgique : les registres se lisent en ligne (AGATHA, compte de Nils) ; méthode, numéros de registres et reste à faire dans `docs/PISTES.md` (« Archives de l'État en Belgique »).
- Branche Certain : ascendance Letellier-Friboulet ajoutée d'après des relevés en ligne, actes à lire ; Poret, trois générations possibles ; mariage Certain-Gimay de 1736 à lire (`docs/PISTES.md`, « ce que le web a donné »). Aussi : derniers actes à lire, deux dates de mariage à trancher, devenir de
  Jean-Baptiste Alexandre Saint-Requier ; Louis Certain, fermier à Étainhus, et sa veuve
  Suzanne-Angélique Acher (mémoire de 1789-1790) : parenté à chercher.
- Gérard Émile van Hille (« Palo »), commandant du « Pierre Guillaumat » : film retrouvé à l'INA (Antenne 2, 24 janvier 1982) ; Le Marin confirme que son nom est dans ses
  listes d'embarquement, dates à obtenir (abonnement Expert ou BnF) ; portrait tiré du film en attente sur `/photos/valider`. Brouillons Gmail à envoyer par Roman.
- Lepoutre : Pierre-François fils (registres militaires), Josse Benjamin (dossier SHD), *Histoire
  de Linselles* (noms restant à regarder).
- Liens directs : Archives de Paris faits (20 décembre 2026) ; restent surtout des éléments qui résument plusieurs actes ; méthodes AD76, Paris et Filae notées.
- Dodet de Villenavotte : femme de Savinien, mariage Dodet-Ménard (avant août 1813), mort de Sophie ; Brantôme : registre repéré, conditions du site à accepter (`docs/PISTES.md`).
- Contrôle du 24 décembre 2026 : une vingtaine de dates impossibles avant 1620, trois doublons possibles (`docs/PISTES.md`).
- Côté Certain dans la presse : fin de l'affaire Lépingle (1913), feu chez Henri Rabourdin (1906), Edmond et Benjamin Saint-Requier (`docs/PISTES.md`).
- Faits divers : les journaux de Roubaix se lisent en entier et gratuitement (Bn-R) ; à lire : un Rabourdin gracié pour un meurtre en 1730, accident de M. Pennehouat en 1938 (`docs/PISTES.md`).
- Personnalités : cousinages Geneanet à suivre acte par acte ; Michel Coisne et de Gaulle, Raymond Devos, mariage Rousseau-Thirouin de 1700 (`docs/PISTES.md`).
- Doutes de l'arbre : Dillies/Dupret, van Hille cousins, doublon Delebecque
  (deux hommes distincts dans la base, registres de Roubaix à voir), fusions Geneanet.
- Second mariage de Marie Catherine Félicienne Charlet avec Baptiste Charles Laurent (mort à Conflans le 20 novembre 1851,
  né à Nogent-les-Vierges, Oise) : entre 1832 et 1851, ni à Conflans, ni à Andrésy, ni à Nogent (tables lues) ;
  reste la table d'arrondissement de Versailles, les communes voisines, Paris. Naissance de Jeanne Wibaux trouvée (20 décembre 2026).
- Idées peu coûteuses (13 décembre 2026) : scanner les albums, interroger les anciens à Noël,
  photographier les papiers de famille, faire relire l'arbre, écrire au cousin Eric Lepoutre,
  courriels aux AD76.
- Autres : table `corrections` (vide au 20 décembre 2026), envoyer le lien à la famille à Noël, Origines.

## Journal (10 dernières lignes ; tout le journal dans `docs/JOURNAL.md`)

<<<<<<< Updated upstream
- 2026-12-24, Nils : **branche Certain** : vingt fiches ajoutées (3 412 personnes), dont sept ancêtres, au-dessus de Geneviève Letellier : Friboulet, Chicot, Geffray, Houel, jusqu'au début du XVIIe siècle, près de Fécamp. Source : relevés en ligne du groupement généalogique du Havre, **actes à lire**. Doutes notés : prénom du mari de Catherine Leleu (Pierre ou Jacques Poret), Marie Legendre ou Legembre, mère de Suzanne Friboulet. Rien trouvé en ligne sur les parents de François Certain. Ordinateur de Nils éteint : sépultures Dervaux et registres de Bléville en attente. Trace : `scripts/archives/2026-12-24-certain-letellier-friboulet.*`.
- 2026-12-24, Nils : **Guillaume Dervaux et Marie Honoré** : conditions des Archives du Nord acceptées par Nils, registres lus. Jean François Dervaux est baptisé le 30 octobre 1698 ; quatre frères ajoutés (3 392 personnes). Trois Guillaume Dervaux vivaient à Tourcoing en même temps : la naissance du 29 septembre 1663 (fils de Jean et de Catherine Lemettre) est probable, pas prouvée, donc parents non ajoutés. Cotes ajoutées à toutes les sources des Archives du Nord. Trace : `scripts/archives/2026-12-24-guillaume-dervaux-enfants.*`.
- 2026-12-24, Nils : **Archives du Nord : question en attente**. Le site demande d'accepter ses conditions de réutilisation avant de montrer les registres (gratuit hors usage commercial ; citer la source avec sa cote). Rien accepté sans l'accord de Nils ; la recherche des naissances de Guillaume Dervaux et de Marie Honoré attend. Détail : `docs/PISTES.md`, « Leers et Tourcoing ».
- 2026-12-24, Nils : **widget de Nils mis à jour** : nouveau dessin et dates refaites avec les recherches du jour (13 dates de plus, 445 en tout) ; contrôles passés. Roman peut reprendre les trois fichiers de `widget-du-jour/` pour le sien. **Guillaume Dervaux et Marie Honoré** : registres pas encore lus (ordinateur de Nils non joignable) ; piste web notée comme à vérifier : Guillaume serait né en septembre 1663, fils de Jean Dervaux et de Catherine Lemettre, mais deux arbres se contredisent. Trace : `scripts/archives/2026-12-24-guillaume-dervaux-piste.*`.
- 2026-12-24, Nils : **branche Dervaux de Tourcoing corrigée** (accord de Nils) : Marie Catherine Dervaux, épouse d'Adrien Joseph Six, a maintenant ses vrais parents, Jean François Dervaux et Marie Françoise Delecourt, et ses grands-parents Guillaume Dervaux et Marie Honoré. Cinq fiches créées, dont son frère François Joseph (3 388 personnes). Huit personnes ne sont plus ancêtres directs, leurs fiches restent. Trace, avec l'état d'avant : `scripts/archives/2026-12-24-dervaux-correction-parents.*`.
=======
- 2026-12-24, Roman : **bug corrigé sur téléphone** (signalé par la famille) : avec « Frères et sœurs », toutes les générations après les grands-parents disparaissaient sur la plupart des téléphones. Le centre de la roue prenait toute la place ; il garde maintenant au plus 70 % du rayon. Vérifié sur 6 tailles d'écran et tous les rayons. Règle : `docs/TECHNIQUE.md`.
>>>>>>> Stashed changes
- 2026-12-24, Roman : **métiers et doutes remis au propre sur 63 fiches**. 36 métiers cachés dans les notes ou les actes sont maintenant en haut de la fiche (Noël van Hille agriculteur, Paul Pennehouat mécanicien d'aviation, Raymond Lepoutre ingénieur…) ; l'onglet Métiers reconnaît aussi les institutrices, commerçantes, forgerons, sabotiers, religieux : 477 personnes qui travaillaient, 443 avant. 21 fiches d'avant 1620 disent maintenant que leurs dates sont impossibles ou peu probables, 4 qu'elles sont peut-être en double. Rien n'est effacé. Trace : `scripts/archives/2026-12-24-metiers-et-dates-impossibles.*`.
- 2026-12-24, Roman : **page « Questions à poser en famille »**, prête pour Noël : 32 questions par famille avec ce que l'on sait déjà (surnom « Palo », métier d'André, « Taraine », ferme de Noël, albums d'Étienne…), un bouton « Raconter » qui ouvre le souvenir (écrire, parler, document), et une feuille à imprimer avec des lignes. Accès : menu du téléphone, Récits, Portraits, ou `#v=questions`. Corrigé : le surnom de Marguerite « Guitte » Lepoutre s'écrivait mal.
- 2026-12-24, Roman : **recherche dans tout le site** : un mot comme « incendie », « notaire » ou « Légion d'honneur » trouve maintenant aussi les récits et les passages des fiches (avant : seulement les noms, lieux et métiers). Trois groupes de réponses, mot surligné ; toucher un passage ouvre la fiche au bon endroit. Les maires passent avant les Lemaire. Détail : `docs/TECHNIQUE.md`.
- 2026-12-24, Nils : **Tourcoing, suite** : les deux mariages Dervaux-Delecourt de 1729 sont lus. Les deux épouses étaient sœurs, donc seule la branche Dervaux change ; les vrais grands-parents sont Guillaume Dervaux et Marie Honoré (mariés le 2 mai 1689). Deux doutes levés par les baptêmes de Marie Christine Dumortier (26 février 1727) et de Marie Jeanne Catoire (22 novembre 1721). Correction des parents Dervaux toujours en attente de l'accord de Nils. Traces : `scripts/archives/2026-12-24-dervaux-mariages-1729.*`, `2026-12-24-dumortier-catoire-baptemes.*`.
- 2026-12-24, Nils : **erreur trouvée dans la branche Dervaux de Tourcoing** : l'épouse d'Adrien Joseph Six est la fille de Jean François Dervaux et de Marie Françoise Delecourt, et non de Jean Antoine et de Marie Joseph Delecourt. Deux petites filles de même nom ont été baptisées à un jour d'écart, les 7 et 8 mai 1733 ; l'acte de décès de 1769 tranche. Actes et dates ajoutés sur sa fiche ; parents pas encore changés (accord de Nils demandé). Trace : `scripts/archives/2026-12-24-dervaux-1733.*`.
<<<<<<< Updated upstream
=======
- 2026-12-24, Nils : **Leers et Tourcoing (Archives du Nord)** : vingt actes de Leers retrouvent la famille de Charles Louis Delreux et d'Angélique Decraene (baptêmes, décès, onze frères et sœurs ajoutés). À Tourcoing, une table des mariages 1629-1792 donne 73 mariages d'ancêtres : 19 actes lus, 54 relevés dans la table. Six ancêtres nouveaux (Tonnel, Deldalle, Pollet, Dewasier, Deltete, Vienne) ; Angélique Glorieux est la sœur d'Anne Marie Glorieux. Doutes notés (Dervaux, Trentesaux, Dumortier). 3 383 personnes. Trace : `scripts/archives/2026-12-24-leers-tourcoing-mariages.*`.
- 2026-12-24, Roman : **hébergement français gratuit étudié** (question de Roman, rien n'est changé sur le site). Possible chez alwaysdata (Paris, gratuit) : site construit et mesuré, 150 à 195 Mo de mémoire sur 256. Point à régler avant le pays : la copie de secours `public/data/` est dans ce dépôt public, donc hors du code d'accès. En attente du choix de Roman. Détail : `docs/TECHNIQUE.md`, « Hébergement européen ».
- 2026-12-24, Nils : **famille Dujardin de Mouscron complétée** : dix actes lus. Pierre Toussaint est enterré le 26 mai 1770 et laisse cinq filles ; cinq sœurs d'Henriette ajoutées (3 366 personnes). Mariages trouvés à Luingne : Dujardin-Moulin (1er juillet 1727) et Moulin-Bonte (2 mai 1696). Baptême de Jean Baptiste Dhaze (9 janvier 1737) ; mort du petit Antoine Trentesaux (10 avril 1731). Doutes sur la naissance de Jeanne Bonte notés dans `docs/PISTES.md`. Trace : `scripts/archives/2026-12-24-dujardin-mouscron-luingne.*`.
- 2026-12-24, Nils : **lot du Hainaut vérifié en ligne** (36 éléments, dates et familles justes ; appliqué par Roman, rien relancé), puis **quatre sépultures et un baptême lus** : Pierre Bracaval (mort le 2 septembre 1730), sa veuve Jeanne Mullier (15 février 1735), Jacques Mullier (22 avril 1730, enterré dans l'église de Néchin), Marguerite Jeanne Ducoulombier (novembre 1770), dont l'acte révèle un fils, Jean Baptiste Dhaze (3 361 personnes). Arrêt : l'ordinateur de Nils n'est plus joignable. Trace : `scripts/archives/2026-12-24-nechin-mouscron-sepultures.*`.
>>>>>>> Stashed changes
