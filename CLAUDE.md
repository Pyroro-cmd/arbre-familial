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

- Pas de pastilles « à savoir » sur la roue (choix de Nils, 9 décembre 2026 : jugées pas
  jolies).
- Roue (Roman, 23 décembre 2026 ; remplace les règles de taille de Nils du 15 décembre) : **une image fixe, comme une carte** : on
  zoome et on déplace l'écran, rien ne change de place. **Ne pas revenir au zoom qui change de personne au centre ni aux étiquettes
  « parents de … »** (essayés et refusés : « on ne sait jamais où on est »). **Roue complète à l'ouverture** ; cases de même taille sur un
  même cercle, qui rapetissent peu à peu d'une génération à la suivante (les branches lointaines doivent rester grandes) ; père et mère
  au-dessus de l'enfant, reliés par un trait bleu et un trait rose ; **choix « Les deux / Carole / Olivier »** ; noms jusqu'à 13 px, qui
  grandissent avec le zoom et **restent accrochés à leur case quand on se déplace** ; petite carte avec le cadre de la vue et « Vous êtes ici ». Frères et sœurs enlevés au départ, bouton pour les remettre.
- Photos de profil (Roman, 23 décembre 2026) : en avoir le plus possible ; toujours **afficher la photo**, pas seulement un
  lien, même pour les portraits trouvés sur Geneanet, dans un livre ou une vente. Rond de profil sur la roue, silhouette sans
  photo. Restent valables : personnes décédées seulement, image regardée et identité vérifiée, source et auteur écrits,
  jamais un lieu à la place d'un visage, pas d'image avec le filigrane d'une agence.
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
- Claude in Chrome (Roman, 18 décembre 2026) : extension installée dans le Chrome de Roman ; à utiliser pour
  les sites qui refusent le navigateur cloud de Claude (Westhoek verbeeldt, historischekranten.be,
  Mémoire des hommes, Archives des Yvelines et d'Eure-et-Loir après un clic de Roman sur « Continue », Archives de l'Oise dont Roman a
  accepté les conditions de réutilisation le 20 décembre 2026).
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
  jamais vers l'accueil du site si un lien direct existe.
- Fiches (Nils, 23 décembre 2026) : toutes les infos en une seule liste, du plus ancien au plus récent, sans rubriques ; en haut, une
  ligne courte métier / mandat (`job` : métiers séparés par des virgules, dans l'ordre des dates). Affichage fait par Roman le 23 décembre pour toutes les fiches ; tout nouvel élément doit avoir sa date `d`.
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
- Quatre onglets (23 décembre 2026) : Arbre (Roue, Branches, Portraits, Lignées, Constellation), Carte (Lieux, Berceaux,
  Trajets, Origines, voyages remarquables), Métiers, Récits ; envoi de photos sur `/photos`, validation des photos et des
  souvenirs sur `/photos/valider`. Impression d'une roue en A4 ou A3 ; souvenirs (texte, voix, document) sur chaque fiche.
- Roue (23 décembre 2026, troisième version) : image fixe, zoom (molette, deux doigts, double toucher, + et −) et déplacement ; petite
  carte avec le cadre de la vue, « Vous êtes ici », « Voir toute la roue » ; toucher ou chercher quelqu'un l'amène à l'écran et trace son
  fil ; « Les deux / Carole / Olivier » ; frères et sœurs enlevés au départ ; ronds de profil ; téléphone : carte courte au toucher, menu unique.
- Onglet Métiers (18 décembre 2026) : répartition des métiers parmi ceux qui travaillaient, par siècle,
  par branche, femmes, de père en fils, charges.
- Branches : cartes par génération, bouton « … ancêtres ». Récits illustrés, « Ce jour-là » en haut. Icône du site = miniature de la roue.
- Fiche : photo de profil et galerie (portraits, documents, lieux), « Archives et faits » en une liste par ordre de date, ligne métier / mandat en haut,
  badge de confiance et lien direct vers le document, signalement d'erreur.
- Widget « La famille, chaque jour » : dossier `widget-du-jour/` ; créé chez Roman le 23 décembre 2026, à créer chez Nils.
- Arbre : 3 177 personnes (23 décembre 2026), aucun lien cassé.

## En cours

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
  vérifier (photo 2 très probablement mal légendée).

## Pistes (une ligne chacune ; détail dans `docs/PISTES.md`)

- Angélique Dodet : internement à Saint-Yon (contexte établi le 18 décembre 2026 ; encore au Havre au
  recensement de décembre 1881 ; registre d'entrées de l'asile pas en ligne, à demander à l'hôpital du Rouvray, courriels prêts), succession de 1883. Sœur trouvée le 23 décembre 2026 (Marie Caroline, Mme Sédille, à Verzy). Successions de ses parents (1885, 1895) : références trouvées, à lire en salle aux Archives de Paris.
- Branche Certain : derniers actes à lire, deux dates de mariage à trancher, devenir de
  Jean-Baptiste Alexandre Saint-Requier ; Louis Certain, fermier à Étainhus, et sa veuve
  Suzanne-Angélique Acher (mémoire de 1789-1790) : parenté à chercher.
- Gérard Émile van Hille (« Palo ») : commandant du « Pierre Guillaumat » vers 1978-1981 ; fait, dates et récit mis sur le
  site le 20 décembre 2026 (accord de Roman) ; portrait tiré du film en attente sur `/photos/valider`. Preuve officielle :
  courriers prêts (3 brouillons Gmail, 4 formulaires ouverts ; doc privé de Roman), à envoyer par Roman.
- Lepoutre : Pierre-François fils (registres militaires), Josse Benjamin (dossier SHD), *Histoire
  de Linselles* (noms restant à regarder).
- Liens directs : Archives de Paris faits (20 décembre 2026) ; restent surtout des éléments qui résument plusieurs actes ; méthodes AD76, Paris et Filae notées.
- Doutes de l'arbre : date du mariage de Caroline van Hille (1793 ?), Dillies/Dupret, van Hille cousins, doublon Delebecque
  (deux hommes distincts dans la base, registres de Roubaix à voir), fusions Geneanet.
- Second mariage de Marie Catherine Félicienne Charlet avec Baptiste Charles Laurent (mort à Conflans le 20 novembre 1851,
  né à Nogent-les-Vierges, Oise) : entre 1832 et 1851, ni à Conflans, ni à Andrésy, ni à Nogent (tables lues) ;
  reste la table d'arrondissement de Versailles, les communes voisines, Paris. Naissance de Jeanne Wibaux trouvée (20 décembre 2026).
- Idées peu coûteuses (13 décembre 2026) : scanner les albums, interroger les anciens à Noël,
  photographier les papiers de famille, faire relire l'arbre, écrire au cousin Eric Lepoutre,
  courriels aux AD76.
- Autres : table `corrections` (vide au 20 décembre 2026), envoyer le lien à la famille à Noël, Origines.

## Journal (10 dernières lignes ; tout le journal dans `docs/JOURNAL.md`)

- 2026-12-23, Nils : **N6 terminée, et N5 complète : Côtes-d'Armor.** Les cinq derniers ancêtres des générations 3 et 4 (Pennehouat, Perrot, Boncors) ont leurs « Archives et faits », et les parents de Marie Rose Le Coedic sont confirmés, d'après l'index Généarmor : **index seulement, actes à lire** (confiance 80 à 85). 51 fiches créées (8 ancêtres directs, 43 frères et sœurs), dates exactes de la fratrie Boncors ; 3 177 personnes. Un doute noté sur les parents de Jean François Boncors. La salle virtuelle des Côtes-d'Armor remarche, mais demande d'accepter ses conditions : question posée à Nils. Trace : `scripts/archives/2026-12-23-index-cotes-darmor.*`.
- 2026-12-23, Roman : **cartes de Gérard et de Bernadette van Hille allégées** (demande de Roman) : une seule petite phrase, en petit (« Gérard et Bernadette sont tous deux nés van Hille. »), à la place des trois mentions répétées de leur parenté ; rappel retiré aussi de la carte de Carole et de deux récits. Aucune autre fiche changée, liens de l'arbre intacts. Anciens textes gardés dans `scripts/archives/2026-12-23-gerard-bernadette-une-phrase.*`. Texte à envoyer à Nils pour le widget : prêt.
- 2026-12-23, Roman : **widget du jour pour iPhone et iPad** (demande de Roman) : un grand carré « La famille, chaque jour » dans l'app Claude ; chaque jour, une date de la famille (304 dates exactes) et un fait insolite (77, tirés des récits), avec un bouton pour en voir un autre, et un choix Carole ou Olivier. Un site ne peut pas poser de widget et un widget Claude ne se partage pas : **chacun crée le sien avec son Claude ; pour Nils, tout est prêt dans `widget-du-jour/` (lire `LISEZMOI.md`)**. Sur le site : une adresse peut ouvrir un récit précis (`#v=recits&n=…`), utilisée par le widget.
- 2026-12-23, Nils : **N6, deuxième lot : six actes lus à Bordeaux, Paris et Conflans** ; 16 des 21 ancêtres des générations 3 et 4 ont maintenant leur acte. Corrigé : Geneviève Jollivet est née le 16 avril 1870 (et non le 7), Joseph Lepoutre et Émilie Bouchard se sont mariés le 12 janvier 1904 (et non le 14) ; Julien Bouchard est bien né le 7 avril 1833. Précisé : Clara Cuginaud (1er octobre 1844), Éléonore Lepeuve (18 février 1832). Un oncle Dagoty retrouvé ; 3 126 personnes. Méthode des Archives de Bordeaux notée. Restent les cinq des Côtes-d'Armor (site en panne). Trace : `scripts/archives/2026-12-23-actes-generations-3-4-bordeaux-paris-conflans.*`.
- 2026-12-23, Roman : **Nils peut maintenant modifier le code lui-même et publier sans confirmation de Roman.** Roue : branches lointaines plus grandes (cases environ 1,5 à 2 fois plus grandes, 4 fois ou plus avec un seul côté ; les tailles diminuent peu à peu) ; **choix « Les deux / Carole / Olivier »** sur la roue et dans les branches ; noms accrochés à leur case pendant le mouvement, zoom plus doux. **Prénoms entiers** et homonymes distingués (Joseph Certain, Joseph Désiré Certain, Joseph Henri Certain). **Dessin retiré** (`Crown.js`). **Téléphone** : une seule barre avec un menu, recherche derrière une loupe, panneau de la carte replié. Vérifié : 3 125 personnes sur 3 125 avec leur nom, 7 tailles d'écran.
- 2026-12-23, Nils : **N6, premier lot : neuf actes lus** (Nord et Dreux) pour 11 des 21 ancêtres des générations 3 et 4 sans « Archives et faits ». Corrigé : William van Hille et Rose Piat se sont mariés à Roubaix le 9 août 1890, pas à Lomme (carte et fiches) ; Henri Rabourdin est né le 30 novembre 1862 et s'est marié le 28 mai 1892 ; Marguerite Trentesaux est née le 8 juillet 1871 et morte le 19 janvier 1950. 19 frères et sœurs créés, 3 125 personnes. Reste : Paris, Conflans, Beaune, Bordeaux, Belgique, Côtes-d'Armor (`docs/PISTES.md`). Trace : `scripts/archives/2026-12-23-actes-generations-3-4-nord-dreux.*`.
- 2026-12-23, Roman : **la roue redevient une carte fixe** (retour de Roman sur la version précédente : « on ne sait jamais où on est »). On zoome et on déplace l'écran, rien ne change de place ; plus de roue qui change de centre ni d'étiquettes « parents de … ». Chaque couple est exactement au-dessus de son enfant, relié par un trait bleu (père) et rose (mère) ; les noms grandissent avec le zoom au lieu d'apparaître d'un coup ; le zoom s'arrête quand on lit bien ; petite carte avec un cadre rouge et « Vous êtes ici ». **Fiches : demande de Nils faite** (une seule liste par ordre de date, avec l'année à gauche ; métier et mandats entre parenthèses en haut). Roman accepte d'avance les demandes de Nils. Impression A4 et A3 plus lisible (4 à 6 générations écrites). Corrigé : sur téléphone, un toucher ouvrait parfois une image de la fiche. Vérifié : 3 106 personnes sur 3 106 avec leur nom, 7 tailles d'écran.
- 2026-12-23, Nils : **N5 terminée : 13 personnes sur 14 de la génération 5 ont leurs parents.** Grivot et Dufour trouvés à Chécy (cinq actes lus : mariage de 1822, naissances de 1823, 1826 et 1833, mariage Rabourdin de 1855) : leurs vrais prénoms étaient Louis Augustin et Appoline. 23 fiches créées, 3 106 personnes. Marie Rose Le Coedic : une piste notée « à vérifier ». Méthode des Archives du Loiret notée. Suite : N6. Trace : `scripts/archives/2026-12-23-parents-grivot-dufour.*`.
- 2026-12-23, Nils : **N5, suite : les quatre du Finistère et Saladin-Hervault ont leurs parents** : quatre actes lus (mariages de Saint-Ségal 1806 et Quimerch 1809, décès de 1851, naissance de Catherine Cévaër, le 6 avril 1820 et non le 20) ; Saladin et Hervo d'après un arbre qui cite l'état civil. 66 fiches créées, 3 083 personnes. Restent Grivot, Dufour et Le Coedic. Trace : `scripts/archives/2026-12-23-parents-finistere-rostrenen.*`.
- 2026-12-23, Roman : **roue et branches refaites, « on s'y perd une fois qu'on zoome »** (retour de Roman). Zoomer ne grossit plus le dessin : la personne visée passe au centre et ses ancêtres prennent toute la place ; la roue reste entière et les noms sont toujours écrits, même pendant le mouvement. Les deux parents sont exactement au-dessus de l'enfant, avec « parents de Gérard » écrit entre les deux ; plus de traits à suivre. Panneau « Vous êtes ici » : chemin depuis Carole ou Olivier, bouton pour redescendre, petite carte de toute la famille. Fratries trop nombreuses : une case « 5 frères et sœurs ». **Branches** : des cartes lisibles et un bouton « … ancêtres » pour aller plus loin, à la place de la vue d'ensemble. Vérifié : les 3 017 personnes ont leur nom écrit dans une roue ; 8 tailles d'écran. Demande de Nils sur la présentation des fiches vue, à faire ensuite.
