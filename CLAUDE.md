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
- Roue (Roman, 23 décembre 2026 ; remplace les règles de taille de Nils du 15 décembre) : **cases de même taille sur un
  même cercle** (ancêtres entre eux, frères et sœurs entre eux) ; **texte à taille fixe à l'écran**, noms 13 px, reste
  11 px ; la roue s'adapte aux noms, jamais l'inverse. **Parenté toujours visible** : bleu = père, rose = mère, trait de
  l'enfant vers ses parents, fil écrit jusqu'à Carole ou Olivier. Frères et sœurs enlevés
  au départ, bouton « Frères et sœurs » pour les remettre.
- Photos de profil (Roman, 23 décembre 2026) : en avoir le plus possible ; toujours **afficher la photo**, pas seulement un
  lien, même pour les portraits trouvés sur Geneanet, dans un livre ou une vente. Rond de profil sur la roue, silhouette sans
  photo. Restent valables : personnes décédées seulement, image regardée et identité vérifiée, source et auteur écrits,
  jamais un lieu à la place d'un visage, pas d'image avec le filigrane d'une agence.
- Textes du site (Roman, 23 décembre 2026) : 13, 14, 15, 17, 20, 24, 30 px (11 pour les légendes) ; ne pas en ajouter.
  Écrire pour quelqu'un qui ne connaît ni la généalogie ni le site : pas d'abréviation (sauf dates sur la roue), pas de
  chiffre sans son explication, « touchez » plutôt que « cliquez ».
- Roue : pas de conjoint dans les cases, pas de prénoms du milieu (« Monique Pennehouat ») ;
  légende « Familles alliées » repliée au départ (choix de Nils, 15 décembre 2026).
- Forme Arbre : une branche à la fois au départ (van Hille), en entier, avec ‹ › pour passer
  aux suivantes ; carte cadrée sur l'Europe dans tous ses onglets ; Récits : un récit au hasard
  ouvert d'office, bouton « Récit suivant » ; photo de profil jamais prise d'un lieu (choix de
  Nils, 15 décembre 2026).
- Roue : fratries rangées comme sur l'ancien site, parents au-dessus de toute la fratrie
  (choix de Nils, 9 décembre 2026 : plus simple à comprendre).
- Pas de noms de branches sur la roue (choix de Nils, 9 décembre 2026).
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
- Code : `components/App.js` (coquille), `Wheel.js` + `lib/wheelLayout.js` (roue), `Crown.js`
  (ancien), `Tree.js` (arbre), `MapView.js` (carte, Origines), `Fiche.js` (fiche), `Metiers.js` +
  `lib/metiers.js` (métiers), `lib/model.js`.
  Données : `app/api/arbre/route.js` (Supabase, cache 2 min) ; copie de secours `public/data/`.
- Accès : code commun vérifié par `middleware.js` et les fonctions `acces_jeton` / `acces_ok`
  (seul le haché est gardé, dans `admin_config`).
- Base : table `persons` (≈2 900 personnes ; JSON `parents`, `children`, `siblings`, `spouses`,
  `archives` = éléments « Archives et faits » `{k, t, s, u, conf, img}`), `images` (galerie),
  `photo_proposals`, `corrections`, `trouvailles`. Fonctions Edge `deposer-document` et
  `moissonneuse` (jeton `x-jeton`, jamais écrit dans le dépôt).

## État actuel (résumé ; détail dans `docs/TECHNIQUE.md`)

- Site en ligne, réservé à la famille par un code d'accès (depuis le 12 décembre 2026), non indexé.
- Onglets : Arbre (formes Roue, Arbre, Ancien), Carte (Lieux, Berceaux, Trajets, Origines,
  voyages remarquables), Lignées, Métiers, Récits, Constellation ; envoi de photos sur `/photos`,
  validation sur `/photos/valider`.
- Roue (23 décembre 2026) : autant de générations que l'écran en montre en entier (3 sur téléphone, 4 ou 5 sur
  ordinateur), réglable ; « Voir sa roue » ou double clic met une personne au centre, lien `#r=<id>` ; le fil à gauche (en
  haut sur téléphone) ; frères et sœurs enlevés au départ (choix gardé) ; ronds de profil, à enlever dans « Réglages » ; téléphone :
  carte courte au toucher. « Toutes » les générations garde l'ancienne géométrie (cases inégales).
- Onglet Métiers (18 décembre 2026) : répartition des métiers parmi ceux qui travaillaient, par siècle,
  par branche, femmes, de père en fils, charges.
- Arbre : une branche à la fois (‹ ›) ou tout l'arbre ; Récits : récit au hasard + « Récit suivant » ;
  icône du site = miniature de la roue (15 décembre 2026). Forme Arbre (20 décembre 2026) : toucher un nom de branche
  l'agrandit, double toucher = zoom, aide en bas, cadrage qui évite le panneau des réglages, étiquettes adaptées au téléphone.
- Fiche : photo de profil et galerie (portraits, documents, lieux), « Archives et faits » avec
  badge de confiance et lien direct vers le document, signalement d'erreur.
- Arbre : 2 927 personnes (23 décembre 2026), aucun lien cassé.

## En cours

- **Répartition (23 décembre 2026) : Roman = design et ergonomie (`components/`, `app/`, `lib/`) ; Nils = recherches et
  contenu (base, `scripts/archives/`, `people.json`, `docs/PISTES.md`). Lire `docs/REPARTITION.md` avant de commencer
  une tâche, y noter « en cours », et passer par « Demandes à l'autre » pour ce qui est chez l'autre.** Tâches D1 à D9 (design) faites le 23 décembre ; propositions P1 à P8 en attente du choix de Roman ; à relire par Roman et Nils sur le site.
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
  proches (générations 4-7) ; ordre : prolonger ces lignées (Auffret-Cévaër fait le 20 décembre ; reste Vimont, puis génération 5), sourcer les générations 2-5,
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

- 2026-12-23, Nils : récit « L'homme qui sauva l'évêque de Gibraltar » publié à la place de « Sauveteur au Havre » (accord de Nils ; ancien texte gardé dans `scripts/archives/2026-12-23-recit-sauveteur.json`) ; titre et année changés dans `lib/recits.js` pour garder l'étoile et la date (1876).
- 2026-12-23, Roman : **relecture complète du site comme un visiteur qui l'ouvre pour la première fois** (D9) : mode d'emploi à côté de la roue, dates en toutes lettres (« vers 1340 »), « 7 générations avant elle », rois et présidents en phrase (« sous Louis XV »), fiche rangée (famille avant les boutons, sources repliées, un seul lien pour signaler), carte en français et lisible sur téléphone (elle montrait surtout l'Afrique), pourcentages des Origines corrigés (barres toutes pleines), noms de Constellation qui ne se chevauchent plus, fiabilité des récits en mots. Portraits (D8) : 63 personnes, dont Émile Rabourdin (buste, Salon de 1907) et Achille Wibaux (photo de 1900) ; portraits de Dixmude copiés chez nous. Contrôle GitHub « Contexte à jour » corrigé : il ne bloque plus un envoi qui ne touche que `docs/`. Propositions P1 à P8 dans `docs/REPARTITION.md`. Trace : `scripts/archives/2026-12-23-portraits-suite.*`.
- 2026-12-23, Nils : fiche d'Angélique Dodet refaite en recueil des recherches : 28 éléments (12 anciens gardés, 16 ajoutés : parents, sœur, tantes, enfants, mari, adresses, rue d'Albanie, asile, hypothèses, ce qui reste à chercher) ; âge corrigé (35 ans) aussi dans le récit « L'asile, puis l'exil vers Paris ». Brouillon d'un récit « L'homme qui sauva l'évêque de Gibraltar » (remplacerait « Sauveteur au Havre »), accord de Nils attendu. Traces : `scripts/archives/2026-12-23-fiche-angelique-dodet.*` et `2026-12-23-brouillon-recit-sauveteur.json`.
- 2026-12-23, Nils : Joseph Désiré Certain, suite (*Journal de Rouen*) : première médaille d'argent le 8 juin 1864 (il transporte déjà les dépêches de la poste maritime) et récit complet du sauvetage du 3 août 1876 : l'évêque anglican de Gibraltar, M. Trower, sauvé au Grand-Quai du Havre, sa femme morte peu après. Ni faillite, ni avis de décès trouvés. Trace : `scripts/archives/2026-12-23-sauvetages-certain-1864-1876.*`.
- 2026-12-23, Roman : photos de profil : rond sur chaque case de la roue (visage toujours droit ; silhouette si aucune photo), dans le fil et sur la carte du téléphone ; portraits passés de 22 à 61 personnes, tous affichés chez nous (Geneanet « Photos anciennes » et arbres publics, livre Coronari), dont Guillaume Pennehouat et Léonie Féry, premiers visages du côté d'Olivier. Frères et sœurs enlevés au départ sur tous les écrans. Écartés : pas la bonne personne ou filigrane d'agence. Pour les parents et grands-parents, seules les photos de famille manquent. Trace : `scripts/archives/2026-12-23-portraits.*`.
- 2026-12-23, Nils : **Joseph Désiré Certain, sauveteur : médaille d'or de 1878** (chevaux emportés arrêtés le 20 décembre 1877), médaille d'argent de 1876 et élection au conseil des sauveteurs du Havre, trouvées dans le *Journal de Rouen*, **cherchable par mot sur le site des AD76** (méthode dans `docs/PISTES.md`, utile à toutes les familles de Seine-Maritime). Gallica abandonné (contrôle en boucle). Trace : `scripts/archives/2026-12-23-medailles-certain-journal-rouen.*`.
- 2026-12-23, Roman : roue refaite pour la cohérence : sur chaque cercle, tous les ancêtres ont la même taille de case (et les frères et sœurs entre eux) ; lien de parenté constant (bord bleu = père, bord rose = mère, trait de l'enfant vers ses parents, « mère de Gérard » écrit dans la case, fil complet « sa mère, son père… » à gauche de la roue, en haut sur téléphone, et dans la fiche) ; bouton « Frères et sœurs » pour les enlever ; toucher une personne laisse son fil en couleur et efface le reste ; téléphone : roue entière sans glisser, commandes en bas, carte courte au toucher. Testé sur 9 tailles d'écran et 3 510 roues.
- 2026-12-23, Nils : mère d'Angélique Dodet trouvée : morte à Chaumont (Haute-Marne) le 6 janvier 1895 chez son gendre Sédille, architecte (fiche corrigée). Foyer Certain-Dodet trouvé au recensement du Havre de 1876 (rue Saint-Jacques, vue 280) : lui déjà employé des postes, elle marchande de fruits, une domestique ; ajouté à 3 fiches. En attente : Gallica (contrôle à passer par Nils) pour la médaille de 1876 et une faillite éventuelle. Traces : `scripts/archives/2026-12-23-deces-faucheron-chaumont.*` et `2026-12-23-recensement-havre-1876.*`.
- 2026-12-23, Nils : **sœur d'Angélique Dodet trouvée** : Marie Caroline Dodet (Paris 1850 - Verzy, Marne, 1900), femme de l'arpenteur-géomètre Léon Lucien Sédille ; fiche `dodet_mc` créée et reliée (2 927 personnes). Leur mère Victoire Faucheron n'est pas morte à Verzy ; reste Chaumont. Archives de la Marne : liens seulement, pas de copie d'images. Trace : `scripts/archives/2026-12-23-marie-caroline-dodet.*`.
- 2026-12-23, Roman : design, tâches D1 à D5 faites. Roue : texte à taille fixe à l'écran (noms 13 px, dates 11 px), 4 générations au départ, entière à l'écran sur ordinateur (122 noms écrits sur 123 ; avant : 26 lisibles) ; bouton « Voir sa roue » dans la fiche (ou double clic) : la personne passe au centre, chemin en haut, bouton retour du navigateur ; les 2 924 personnes sont atteignables sans zoomer. Réglages repliés, boutons de zoom en bas à droite, fiche sous la barre du haut, téléphone (onglets entiers, boutons de 44 px), 8 tailles de texte au lieu de 25 dans tout le site.
