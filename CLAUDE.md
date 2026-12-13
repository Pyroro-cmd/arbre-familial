# CLAUDE.md : règles et mémoire partagée du site « Arbre de Carole et Olivier »

Ce fichier est la mémoire commune du projet. Roman et Nils travaillent chacun depuis leur
propre compte Claude : aucun des deux Claude ne voit les discussions de l'autre. **Ce fichier,
sur GitHub, est la seule mémoire partagée.** Ce qui n'y est pas écrit sera oublié.

## Règles obligatoires (à chaque message, sans exception)

1. **Au début de CHAQUE message reçu** : `git pull` sur `main` (si le dépôt n'est pas encore
   ouvert dans la discussion, le cloner : `https://github.com/Pyroro-cmd/arbre-familial`).
   Si `CLAUDE.md` a changé, le relire (au moins « État actuel », « Décisions » et le haut du
   « Journal ») : l'autre personne a peut-être avancé entre-temps.
2. **À la fin de CHAQUE réponse où quelque chose a avancé** (code, base, contenu, mais aussi
   une décision, une idée retenue, un problème trouvé, une question en attente) :
   - mettre à jour ce fichier : une ligne en haut du « Journal » (date, prénom, ce qui a
     changé), et « État actuel », « Décisions », « En cours » ou « Pistes » si besoin ;
   - mettre à jour `README.md` si une fonction visible du site a changé ;
   - `npm run build` doit réussir si du code a changé ;
   - **un seul commit avec le code et ce fichier, puis `git push` sur `main` tout de suite**.
   Une réponse n'est pas terminée tant que le push n'est pas fait.
   Si le push est refusé parce que l'autre a poussé entre-temps : `git pull --rebase`,
   régler les conflits (dans `CLAUDE.md`, garder les lignes des deux), puis repousser.
3. **Base Supabase** : toute modification de structure passe par une migration nommée
   (`apply_migration` du connecteur Supabase) et le même SQL est copié dans
   `supabase/migrations/AAAAMMJJHHMMSS_nom.sql`. Les ajouts de contenu (archives, faits) sont
   tracés dans `scripts/archives/` (un JSON lisible + le SQL appliqué). Il n'y a qu'une base :
   celle du site en ligne. Prévenir avant toute migration qui touche une table existante.
   Ne jamais supprimer de données sans l'accord explicite de la personne qui demande.
4. **Secrets** : le dépôt est public. Jamais de clé, mot de passe ou code de validation des
   photos dans un fichier, un commit ou une pull request. `.env.local` reste hors du dépôt.
   Ne jamais relancer `scripts/seed.py` (il recharge toute la base). Ne jamais modifier
   `archive/artefact-original.zip`.
5. **Textes du site** en français simple. Messages de commit en français.

Des contrôles automatiques aident : GitHub Actions signale tout envoi qui modifie le code
sans modifier ce fichier, et dans Claude Code des rappels font `git pull` à chaque message et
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
- Roue : 3 ou 4 tailles de texte au plus à l'écran, pas une taille par case ; mêmes tailles
  pour les deux parents d'une personne et dans une fratrie quand la place le permet (choix de
  Nils, 9 décembre 2026).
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

## Technique

- Next.js 14 (App Router), React 18, `@supabase/supabase-js`, `maplibre-gl` pour la carte.
- Lancer en local : `npm install` puis `npm run dev` (http://localhost:3000).
- Variables d'environnement (`.env.local` en local, déjà réglées sur Vercel) :
  `NEXT_PUBLIC_SUPABASE_URL=https://xgtishsidyfykzddimfq.supabase.co` et
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publique `sb_publishable_...`, lisible avec l'outil
  Supabase `get_publishable_keys` ou sur la page Clés API).
- Pas de compte utilisateur : un code d'accès commun ouvre le site (`middleware.js` : page du
  code, témoin `acces` signé valable un an, revérifié par la base avec 10 min de mémoire ;
  `/api/…` et `/data/…` répondent 401 sans code ; `_next/static` et `robots.txt` restent
  ouverts). Les écritures passent par des politiques RLS limitées (corrections et photos
  proposées) et des fonctions SQL protégées par code.

### Organisation du code

- `app/page.js` : page principale ; `components/App.js` : coquille, onglets et réglages.
- Roue : `components/Wheel.js` + `lib/wheelLayout.js` ; apparence « ancien » : `Crown.js` ;
  vue Arbre : `Tree.js` + `lib/treeLayout.js`.
- Autres onglets : `MapView.js` (carte ; mode « Origines » avec `lib/origines.js` et
  `lib/originesLieux.js`), `Lignees.js` + `lib/lineages.js`,
  `Recits.js` + `lib/recits.js`, `Constellation.js` (3D).
- `Fiche.js` : fiche d'une personne (archives et faits, photo, signalement d'erreur).
- Photos : `PhotosEnvoi.js` (`/photos`), `PhotosValider.js` (`/photos/valider`),
  `app/api/photo-url/route.js` (import depuis une adresse web).
- `app/api/arbre/route.js` : données depuis Supabase (cache de 2 minutes).
- `lib/model.js`, `lib/peopleIndex.js`, `lib/colors.js` : modèle, recherche, couleurs.
- `public/data/*.json` : copie de secours des données et géométrie de la roue (`wheels.json`).
- `scripts/` : préparation des données, chargement initial, synchronisations, archives.

### Base Supabase

- Tables (lecture publique, RLS partout) : `persons` (≈2 900 personnes, JSON `parents`,
  `children`, `siblings`, `spouses`, `sources`, `decorations`, `archives`, et `photo_url`),
  `places`, `events`, `moves`, `notices` (récits), `site_assets` (frise, ciel, alliés, roues,
  régions), `corrections` (signalements), `photo_proposals` (`en attente` / `validée` /
  `refusée`), `admin_config` (code admin haché, illisible).
- Stockage : `portraits`, `propositions` et `documents` (publics ; `documents` = images
  d'archives, 5 Mo au plus par fichier).
- Table `trouvailles` (lecture publique) : journal de ce qui est déposé ou retiré.
- Table `images` (lecture publique) : galerie par personne (`path` dans `documents`, `kind`
  photo/portrait/document/signature/lieu/metier, `legende`, `source`, `licence`, `url`,
  `conf`). Une image de lieu est rangée une fois (`documents/lieux/<commune>.jpg`) et reliée à
  chaque personne. Table `moisson_etat` : personnes déjà passées (pour ne pas les refaire).
- Fonction Supabase `moissonneuse` (sans JWT, `x-jeton`) : prend les suivants de
  `moisson_suivants(n, gen_max)` (lignée directe jusqu'à la génération 6, puis faits
  marquants, puis les autres ; vivants probables exclus), cherche portrait Wikidata et image
  du lieu de naissance et de décès (Wikidata par coordonnées de `places`, fichier Commons
  réduit à 1000 px), range et remplit `images`. Gallica coupé (`GALLICA = false`) : Gallica
  répond 403 aux serveurs de Supabase comme à l'espace de travail de Claude.
- Tâche `moissonneuse-nuit` (pg_cron + pg_net) : jeton « moisson » tiré dans la base, gardé
  dans le coffre Vault (`moisson_jeton`) et haché dans `admin_config` ; `depot_ok` accepte
  « depot » ou « moisson ». Réponses des appels : `net._http_response`.
- Fonction Supabase `deposer-document` (Edge Function, sans JWT) : dépose une image (base64
  ou adresse web qu'elle télécharge) et l'élément « Archives et faits » avec son indice de
  confiance. Protégée par l'en-tête `x-jeton`, vérifié par `depot_ok(jeton)` contre le haché
  `admin_config.depot`. Appeler avec l'en-tête `x-region: eu-west-3` (Paris) : depuis les
  États-Unis, le site des Archives des Côtes-d'Armor ne répond pas. Le jeton n'est écrit
  nulle part dans le dépôt ; s'il est perdu, en tirer un nouveau et remplacer le haché
  (`update admin_config set hash = crypt('<nouveau>', gen_salt('bf')) where key = 'depot'`).
- Fonctions : `photos_en_attente(code)`, `moderer_photo(code, proposition, decision)`,
  `retirer_photo(code, personne)`, `admin_ok(code)`, `retirer_archive(code, personne, rang,
  texte)`, `retirer_image(code, image_id)`, `depot_ok(jeton)` et `moisson_suivants(n, gen_max)`
  (réservées au serveur) ; déclencheur `photo_validee` ; `acces_jeton(code)` et `acces_ok(jeton)`
  (code d'accès au site, ouvertes à `anon` ; haché du code en `admin_config.acces`, secret de
  signature en `admin_config.acces_secret` ; changer le code : voir `README.md`, cela
  déconnecte tout le monde).
- Migrations appliquées : `schema_arbre`, `seed_temp_policies`, `drop_seed_policies`,
  `photo_proposals`, `persons_archives`, `moderation_photos_par_code` (lisibles avec
  `list_migrations`). Les suivantes sont copiées dans `supabase/migrations/`.

## État actuel

- Accès : depuis le 12 décembre 2026, une page demande le code d'accès (une fois par
  navigateur et par an) avant d'ouvrir le site.
- Onglets : Arbre (formes Roue, Arbre et Ancien, au choix dans les réglages), Carte, Lignées,
  Récits, Constellation. Envoi et validation des photos sur `/photos` et `/photos/valider`.
- Roue (`components/Wheel.js`) : chaque case affiche toutes ses lignes (nom complet, dates,
  fonction, conjoint), comme sur l'ancien site. La taille du texte est calculée sur la case
  (texte le long du rayon, ou le long de l'arc pour les cases larges près du centre), donc elle
  suit le zoom et rien n'est caché. Sous 2,2 px le texte est figuré par un trait.
- Tailles du texte de la roue : une échelle fixe (`STEP` = 0,75 entre deux tailles), la plus
  grande réglée sur les prénoms du premier anneau (30e centile des cases qui y tiennent). Puis
  harmonisation : (1) les deux parents d'une même personne ont la même taille, la plus grande
  qui tient dans les deux cases (Bernadette = Gérard Émile) ; (2) dans une fratrie, frères et
  sœurs ont une seule taille, celle de l'ancêtre si elle tient chez au moins les trois quarts
  d'entre eux, sinon la suivante qui tient ; ceux qui manquent encore de place descendent
  seuls. Dates, fonction et conjoint : la taille suivante de l'échelle. Un nom long passe sur
  deux lignes seulement si la taille finale ne tient pas sur une ligne. Plafond en zoomant fort
  (17 px) aligné sur l'échelle. Les rangées de `buildFratries` portent pour cela une 10e
  colonne `[fratrie, ancêtre, fratrie de l'enfant]`.
- Disposition de la roue (`lib/wheelLayout.js`, `buildFratries`), comme sur l'ancien site :
  une personne et ses frères et sœurs forment un bloc sur le même anneau, et les deux parents
  s'étendent au-dessus de tout le bloc (donc au-dessus de tous leurs enfants). Bloc du père :
  frères et sœurs puis lui ; bloc de la mère : elle puis ses frères et sœurs. Place de chaque
  case proportionnelle à la hauteur de son texte, ancêtre 2,2 fois plus large qu'un frère ou
  une sœur (constantes `S_MIN` et `ANC_W` de l'ancien outil `ops.py`). Un frère ou une sœur qui
  est aussi un ancêtre ailleurs (cousins mariés) devient un renvoi « déjà présent(e) ».
  L'arbre ancien (`Crown.js`) garde l'ancienne règle (chacun exactement sous la jonction de ses
  parents, frères et sœurs à côté) via `wheelGeo.couronne` (`layout: 'jonction'`).
- Implexes sur la roue (13 décembre 2026, demande de Nils) : quand la personne a plusieurs cases (ancêtre
  redessiné ou case « déjà présent(e) »), la fiche montre « Voir l'autre occurrence » (« Voir l'occurrence
  suivante » s'il y en a plus de deux) ; le bouton centre la roue sur la case suivante et l'entoure. La roue
  retient la case touchée (`S.selW`), et `focusOther` / `count` sont exposés par `Wheel.js`. Seulement dans la
  forme Roue (pas Arbre ni Ancien). 730 personnes ont plusieurs cases dans la roue complète.
- Roue sans noms de branches (supprimés le 9 décembre 2026 : ni sur les cases, ni autour du
  cercle, jugés pas jolis) : seuls les noms des personnes sont écrits.
- Arbre ancien (`components/Crown.js`) : couronne en dôme (rayon qui croît de moins en moins
  vite), part de la couronne proportionnelle au nombre d'ancêtres de chaque côté, branches qui
  rayonnent depuis le centre de la couronne, touffes de feuillage au bout des branches.
  Étiquettes compactes à taille fixe à l'écran (« Prénom NOM » et dates), posées par priorité
  sans jamais se chevaucher ; sinon une baie marque la personne.
- Fluidité (`lib/canvasFrame.js`) : pendant un glisser ou un zoom, la roue, l'arbre et l'arbre
  ancien déplacent l'image de la dernière vue au lieu de tout redessiner ; vue nette 150 ms
  après l'arrêt. Mesuré en glissant sur la roue : de 29 à 57 images par seconde. Les
  géométries « 5 générations » et « ancêtres seulement » sont calculées à la demande ; la
  constellation ne redessine plus quand rien ne bouge.
- Pastilles jaunes « à savoir » (personne avec une anecdote `anecdote` ou un récit) : retirées
  de la roue le 9 décembre 2026 ; elles restent dans la vue Arbre (`Tree.js`), et la légende
  ne les mentionne que pour cette vue.
- Carte, « Voyages remarquables » (`public/data/voyages.json`, fichier statique, pas dans la
  base) : Wibaux, Canterbury, Smyrne, Florence et, depuis le 12 décembre 2026, les campagnes de
  Josse Benjamin Lepoutre (12 étapes, points au cœur de chaque théâtre d'opérations).
- Carte, modes Lieux, Berceaux, Trajets (ancien nom « Déplacements ») et Origines. Un berceau
  est le lieu où une branche (tout un grand-parent) compte le plus de naissances, pas le plus
  ancien lieu du nom : pour la branche Certain c'est Conflans-Sainte-Honorine (93 naissances),
  Le Havre (5) n'a donc pas de cercle en mode Berceaux mais un point en mode Lieux.
- Mode « Origines » (badge « Estimation ») : % des ancêtres par région historique pour leurs
  enfants, Carole, Olivier ou la personne choisie. Chaque parent compte pour moitié ; un
  ancêtre sans lieu (ou un parent inconnu) prend la région de son enfant, part affichée comme
  « supposée ». Lieu -> région : `lib/originesLieux.js` (sinon région la plus proche à moins de
  120 km, sinon « autres »). Pour chaque région : 3 ou 4 étapes d'histoire et une flèche en
  pointillé (Bretons de l'île, Francs, Vikings, Burgondes, marchands de Smyrne), plus le
  socle commun (agriculteurs d'Anatolie, peuples des steppes). Leurs enfants : Flandre 43 %,
  Bretagne 21 %, Beauce 11 %, Île-de-France 11 %.
- Corrections de l'arbre du 10 décembre 2026 (accord de Roman) : doublon Guillebeert du
  Courouble fusionné dans Guillebert de Courouble (`fv_ducouroubl1510` et son père en double
  `fv_decouroubl0` supprimés), Peronne Delecourt avec un seul mari (son cousin germain),
  Péronne Facon de mère inconnue. 2 901 personnes, aucun lien cassé. Trace et fiches d'avant :
  `scripts/archives/2026-12-10-corrections-courouble*`.
- Fiche, photo de profil et galerie : toutes les images de la personne (photo de famille
  validée, table `images`, documents d'archives avec image) sont rangées de la meilleure à la
  moins bonne (photo, portrait sûr, document, lieu, métier ; puis confiance). La première est
  la photo de profil (avec une étiquette « Son lieu », « Document »… si ce n'est pas un
  portrait), toutes sont en vignettes sous l'en-tête ; clic = grande image avec légende,
  source, licence, badge de confiance et retrait par code (`retirer_image`).
- Fiche, « Archives et faits » : un élément peut porter `img` (image du compartiment
  `documents`, affichée directement, clic = pleine taille) et `conf` (badge « sûr » 80+,
  « probable » 50-79, « à vérifier » sinon). Lien « Ce n'est pas la bonne personne ? » : retrait
  avec le code admin. Site non indexé (`robots.txt`, balise `noindex`). Premier élément avec
  image : registre matricule de Théophile Pennehouat (`pen_p_sib1`, confiance 95), vérifié en
  ligne le 10 décembre 2026.
- Archives et faits : premières séries (une quinzaine de personnes, puis Wibaux et Bouchard),
  puis registre matricule de Théophile Pennehouat (`scripts/archives/2026-12-09-pennehouat`).

## En cours

- Nils : actes d'état civil de la famille Certain (Le Havre, Bléville, Sainte-Adresse) : **tous
  lus le 12 décembre 2026** (17 actes, plus la fiche parisienne de naissance d'Angélique Dodet ;
  les deux fichiers de 1834 « _1 » et « Sainte-adresse » sont identiques, de même pour les deux
  de 1841). Joseph Certain a 8 enfants connus, 7 dans l'arbre (le fils mort-né de 1832 est noté sur la fiche du père, fiche retirée le 13 décembre 2026) (dont Louis Alphonse, 1836, et
  Florence Zélie, 1839, ajoutés ce jour) ; ses frères Jean (né vers 1797), Nicolas (vers 1804) et
  Léon (vers 1808) sont très probablement trois personnes différentes. Angèle Désirée (née en
  1868) n'est pas Marie Certain dite Taraine (réponse de Nils) : fiche créée, sœur de Joseph Henri
  et de Marie. Suite possible : devenir de Louis Alphonse, de Florence Zélie et d'Angèle Désirée
  (peut-être morte avant 1885, à vérifier).
- Plan « archives et images » validé (`docs/PLAN-ARCHIVES.md`). **Étape A faite** le
  10 décembre 2026. Prochaine : B (moissonneuse + Gallica).
- Étape B lancée (10-11 décembre 2026) : galerie et photo de profil en ligne ; moissonneuse
  dans Supabase (fonction `moissonneuse` + tâche `moissonneuse-nuit`, toutes les 6 min de 1 h à
  6 h, 6 personnes par passage). **Limitée à la lignée directe jusqu'à la génération 6**
  (`gen_max: 6`) tant que Roman n'a pas regardé le résultat ; pour tout l'arbre, enlever
  `gen_max` de la tâche (`cron.alter_job` ou nouvelle migration).
- Essai fait sur les 23 personnes vivantes exclues des générations 0 à 3 : 23 sur 23 ont au
  moins une image de lieu (Wikimedia, licence et auteur notés), aucun portrait Wikidata (normal
  pour une famille). 25 fichiers, 8,9 Mo (environ 360 Ko par image).
- Portraits (question de Roman, 11 décembre 2026) : 189 personnes ont vécu après 1855
  (photo possible), dont 97 en lignée directe (générations 1 à 7). Les portraits ne viennent
  pas de bases ouvertes aux robots : recherche assistée dans le navigateur intégré (Geneanet :
  arbres de cousins avec photos, filtre « Documents avec image », presse, faire-part ;
  Gallica ; MémorialGenWeb). Essai : Geneanet trouve pour Gabriel Joseph Certain un faire-part
  de décès (Bibliothèque généalogique, Versailles, conjoint Thérèse Rabourdin), pas encore de
  photo. Roman préfère garder le lieu en photo de profil faute de mieux, jusqu'à ce qu'un
  portrait le remplace (11 décembre 2026).
- Portraits trouvés le 11 décembre 2026 (recherche assistée, compte Geneanet de Roman connecté
  dans le navigateur de l'appli) : **17 ancêtres directs** ont un vrai portrait dans leur
  galerie (Joseph Lepoutre et ses parents et grands-parents Lepoutre, Wibaux, Parent ; William
  van Hille, Rose-Marie Piat, Charles Robert van Hille, Justa Élise van Renynghe ; Émilie
  Bouchard, ses parents Julien Bouchard et Clara Cuginaud, ses grands-parents Bernard Bouchard,
  Théodorine Morelot, Nicolas Jules Cuginaud, Émilie Gautier-Dagoty). Presque tout vient de
  l'arbre Geneanet « madrier » d'Eric Lepoutre (cousin), à parcourir encore. Joseph Lepoutre :
  livre « Lettres de Joseph Lepoutre à Émilie son épouse » (couverture) et « colonel ».
  Trace : `scripts/archives/2026-12-11-portraits-geneanet.json`.
- Méthode qui marche : Geneanet « Photos anciennes »
  (`https://www.geneanet.org/photos-anciennes/search/?go=1&nom=…&prenom=…`), vérifier nom,
  dates et conjoint, puis la fiche de l'arbre (les photos des parents y sont aussi, avec leur
  nom). Image publique la plus grande : `…/deposits/xx/yy/<n°>/medium.jpg` (230 px de haut).
  Dépôt : fonction `deposer-document` avec `galerie: { kind: 'portrait', … }` (sans élément).
  Pas de lecture scriptée des pages Geneanet (refusée) : navigation normale seulement.
- MémorialGenWeb : Roman a un compte, mais le site demande un contrôle anti-robot (« Entrer le
  nombre ci-dessus ») : Roman doit le remplir lui-même dans le navigateur avant la recherche.
- Sources à brancher ensuite : églises (baptême, mariage), métiers (planches anciennes),
  Léonore, Mémoire des hommes, et dans les discussions avec le navigateur : Gallica et
  Geneanet (Claude choisit les photos).

## Pistes

- Angélique Dodet (`dodet_a`), morte en 1883 à l'asile de Saint-Yon (asile départemental des
  femmes, Saint-Étienne-du-Rouvray) : question de Nils (12 décembre 2026) sur la cause et les
  circonstances de l'internement. Pistes par ordre de coût : (1) table des successions et absences : **essai du 12 décembre 2026** : sur le
  site des AD76 (rubrique Enregistrement, `/archive/recherche/enregistrement/n:302`, filtre Bureau + Typologie), les
  tables du bureau du Havre ne commencent qu'en 1944 (3 Q 28/740) ; celles de Rouen 1er bureau (1882-1884, ark
  `vta94056a739ad513a4`, lettre D vers les vues 36-60) et 2e bureau (1883-1884, 3 Q 38/1720, ark `vta9473c114f20742e1`,
  lettre D vues 38-58) concernent les rues de Rouen ; lettre D de février à mai 1883 parcourue en basse définition,
  pas de « Dodet » vu (non certain). Bureau de Saint-Étienne-du-Rouvray (canton de Grand-Couronne jusqu'en 1892)
  non identifié. Le plus simple : index nominatif Filae des tables de Seine-Maritime (« Dodet », 1883), par Nils ; essai du
  12 décembre 2026 dans Chrome **sans compte** : recherche possible mais 8 résultats montrés au plus, lieux et
  conjoints masqués ; « Angélique Dodet » : 1 seul résultat (Saône-et-Loire, sans rapport) ; « Angélique Certain » :
  18 résultats dont 8 visibles, aucun en 1883. Piste vue au passage : « CERTAIN Marie Joséphine Angèle », née en
  1878, morte en 1954 dans l'Aisne (tables de l'Aisne) : peut-être Marie « Taraine » épouse Daumy, à vérifier.
  Avec le compte gratuit de Nils (12 décembre 2026, 21 h) : dates, lieux et conjoints restent masqués, et les filtres
  (lieu, dates) sont réservés à Premium ; « Dodet » toutes tables = 663 résultats, aucun visible en Seine-Maritime ;
  il faut Premium (ou un essai) pour conclure. **Avec Premium (12 décembre 2026, 21 h 30)** : aucun « Dodet » ni
  « Angélique Certain » en Seine-Maritime vers 1882-1885 ; Joseph Désiré Certain (Le Havre 1888) et Marie Honorine
  Saint-Requier (1895) absents aussi ; un seul « Martin » mort en 1883 à moins de 20 km de Saint-Étienne-du-Rouvray
  (et il est dans l'Eure) : Filae n'indexe très probablement pas les tables de Rouen, du Havre ni de Grand-Couronne pour
  ces années (il indexe d'autres bureaux de Seine-Maritime, ex. Gerponville 1896). Seule voie restante : demander aux
  AD76 le bureau de Saint-Étienne-du-Rouvray en 1883, puis lire la table. Piste Aisne précisée : « Marie Joséphine
  Angèle Certain », 1878-1954, morte à Autreville (Aisne), conjoint Gualbert Gardé : prénom, année et mari ne
  collent pas avec Marie (Angélique, 1877, épouse Daumy) ; seulement si elle s'est remariée ; (2) contrat de
  mariage du 6 août 1867 chez Me Jozon (Minutier central) : dot, fortune des Dodet ; (3) registres
  de délibérations de la commission de surveillance de Saint-Yon (AD76, fonds des hôpitaux en
  ligne, délai de 120 ans ; aussi au CH du Rouvray) : pensions, remises, noms ; (4) préfecture :
  arrêtés de placement d'office (AD76, série X ou M, cote à trouver) ; ville du Havre : frais
  d'entretien des aliénés indigents ; (5) tribunal civil du Havre (série U) : séparation de corps,
  administrateur provisoire ; (6) presse du Havre 1875-1883 (Gallica, Retronews) ; (7) naissance
  de Marie Certain : **trouvée le 12 décembre 2026** (17 novembre 1877, 10 rue Saint-Jacques ; les deux
  parents marchands de fruits), plus de cinq ans avant le décès à l'asile ; date d'entrée à l'asile inconnue ; (8) Rapports médicaux imprimés de Saint-Yon (Gallica).
  « Journalière » dans l'acte de décès : déclaration du personnel de l'asile, à ne pas surinterpréter.
- Liens directs (12 décembre 2026) : faits pour 36 éléments de plus (AD76 et livre de Leuridan sur
  Lillonum). Méthode qui marche pour un acte envoyé en fichier : empreinte 40×30 de l'image du
  fichier (Python), puis dans le navigateur de l'appli, sur la page des AD76, comparaison avec
  chaque vue du registre (manifeste `/ark:/50278/<id>/manifest`, vignettes IIIF
  `<service>/full/400,/0/default.jpg`, filtre passe-haut) : la bonne vue sort à 0,98-0,99, les
  autres sous 0,97. Le numéro de vue du lien `/dao/0/<n>` est le rang dans le manifeste, pas le
  numéro du fichier. Restent : naissance de Louise Euphrosine (Le Havre 1841, registre en ligne
  incomplet, introuvable), éléments qui citent plusieurs actes, décès de Bléville 1850 et mariage
  de 1818 (lien vers le registre, sans numéro de vue), 5 éléments des Archives de Paris (mariage
  17e 1867 n° 532, fichier reconstitué 1847 : la recherche par date du site n'a pas répondu).
- Sources à mobiliser, classées et avec ce que Claude peut ouvrir lui-même : `docs/SOURCES.md`
  (12 décembre 2026). Méthode : index par nom (Nils) -> référence -> lecture de l'acte (Claude).
- Méthode qui marche pour l'état civil de Seine-Maritime (12 décembre 2026) : navigateur de
  l'appli (site autorisé), recherche « Tous les champs » = « Havre 1850 » (le champ Commune
  attend la liste) ; les registres de Bléville sont rangés sous « Havre (Le), ancienne commune
  Bléville ». Les images se lisent directement en IIIF :
  `/iiif/disk2/cache/ad76_diffusion/serie_E_etat_civil/havre_le/bleville/fonds_departemental_nmd/<année>/<fichier>/FOND.TIF/<x,y,l,h>/800,/0/default.jpg`
  (nom de fichier relevé dans `performance.getEntriesByType('resource')`). Lire d'abord la
  table annuelle (dernières vues), puis viser la vue. Coût : environ 10 images par acte.
- Tables décennales du Havre (constat du 12 décembre 2026) : classées par initiale seulement,
  puis par date (ex. décès 1853-1862, 4 E 9919, 523 vues, fichiers
  `havre_le/havre_le-TD/fonds_departemental_td/1853_1862_03/FRAD076_4E09919_NNNN`) : la lettre C
  d'une décennie couvre des dizaines de vues, trop cher pour chercher un nom. Les tables annuelles
  en fin de registre (1888, 1895) sont, elles, alphabétiques : 1 à 2 images par an et par semestre.
  Mieux : un relevé ou index nominatif (Filae, Geneanet, cercle généalogique du Havre) consulté
  par Nils, puis lecture ciblée de l'acte. Bléville 1853-1872 (4 E 9927, vues 0108-0172) :
  vues 0134-0135 = naissances P-R ; décès plus loin dans le fichier.
- Tables décennales du Havre 1873-1882 (naissances, 4 E 9906 « A à D », 4 E 9907…) : **alphabétiques par nom**
  (constat du 12 décembre 2026), contrairement à 1853-1862 : les Certain sont aux vues 110-111 du volume A-D.
  Méthode pour trouver la vue d'un acte : en-tête de date d'une vue (environ 4 actes par vue, 8 à 9 actes par
  jour au Havre en 1877), puis marges des vues voisines (numéro et nom). Environ 15 images pour Marie.
- Famille Certain, sources à exploiter plus tard (liste du 12 décembre 2026, rien ouvert) :
  (1) état civil AD76 en ligne (naissances jusqu'à 1918, mariages et décès jusqu'à 1935) :
  (faits le 12 décembre 2026 : décès de Jean-Baptiste François, Joseph Désiré, Angélique Dodet,
  Marie Honorine Saint-Requier) ; restent : devenir de Louis Alphonse, Florence
  Zélie, Angèle Désirée ; **faits le 12 décembre 2026 avec Filae Premium** (index de l'état civil AD76, très
  riche pour Le Havre, Bléville et Sanvic au XIXe siècle) : Florence Zélie morte le 15 janvier 1841, Geneviève Poret
  morte à Bléville le 1er novembre 1851, Léon mort le 23 octobre 1868, Nicolas marié à Bléville le 10 août 1824 avec
  Eugénie Marguerite Saint-Requier (sœur de Marie Honorine : deux frères Certain ont épousé deux sœurs) et mort le
  31 mars 1873 (13 enfants relevés, sans fiches), Honorine Flore morte le 13 octobre 1897 (7 enfants Fornairon relevés,
  sans fiches ; Jacques Fornairon mort en 1889). Louis Alphonse : seule sa naissance est indexée. Angèle Désirée
  morte au Havre le 30 novembre 1868 (Filae, 13 décembre 2026) ; Louis Alphonse : aucune trace après 1836 sur Filae ; fiche d'Eugénie Marguerite créée (`saintrequi_eugenie`, choix de Nils : pas de fiches pour les enfants) ; mariage Certain-Poret (1796) ;
  registres paroissiaux de Bléville et Sainte-Adresse avant 1792 (Certain, Vivier, Poret,
  Saint-Requier, Potel) ; (2) recensements 1836-1936 (AD76 pour Sainte-Adresse et Bléville,
  archives municipales du Havre pour la ville) ; (3) tables de successions et absences (AD76,
  série 3 Q, en ligne, indexées sur Filae) et autres tables de l'Enregistrement avant 1866 ;
  (4) Inscription maritime du Havre (sous-série 6 P, en ligne) pour Jacques Fornairon et les
  Saint-Requier ; (5) répertoires des notaires du Havre (2 E) ; (6) listes de conscription
  (1 R) pour les frères de Joseph et Louis Alphonse ; (7) hors AD76 : contrat de mariage du
  6 août 1867 chez Me Jozon (Minutier central, Archives nationales ; deux notaires Jozon à
  Paris en 1867), listes électorales et état civil communal (archives municipales du Havre).
- Pierre-François Lepoutre fils (`pf1773`) : pour suivre son parcours, (1) vérifié le
  12 décembre 2026 : la 48e de 2e formation (1796-1803) est en GR 18 YC (et non 17 YC), qui ne
  semble pas encore numérisé ; en revanche GR 16 YC (bataillons de volontaires, dont le
  2e bataillon du Nord) et GR 17 YC (1re formation, dont la 48e demi-brigade de bataille) sont en
  ligne sur Mémoire des hommes depuis janvier 2023 : y chercher son entrée vers 1791-1796.
  Mémoire des hommes ne s'ouvre pas dans le navigateur de l'appli (certificat refusé) : Nils doit
  le consulter lui-même et envoyer la page ; (2) s'il servait encore en 1802-1803, registre du 48e de ligne (GR 21 YC,
  en ligne sur Mémoire des hommes) ; (3) campagnes de l'unité 1796-1801 : *Petit historique du
  48e régiment d'infanterie* (Charles-Lavauzelle, 1901), numérisé sur
  bibliotheques-numeriques.defense.gouv.fr, pas encore lu.
- Josse Benjamin Lepoutre : son dossier individuel au Service historique de la Défense
  (Vincennes) donnerait ses affectations exactes ; ces dossiers ne sont pas numérisés
  (consultation sur place) et sa cote n'a pas été trouvée par recherche web le 12 décembre 2026
  (seuls deux dossiers Lepoutre du XXe siècle sont indexés, sans lien avec lui) : la chercher
  directement dans le moteur de l'inventaire du SHD, avec un navigateur (Chrome n'était pas
  joignable ce jour-là).
- *Histoire de Linselles* de Théodore Leuridan (1883, 273 p., PDF envoyé par Nils) : passages
  Lepoutre, Delputte et Destombes exploités le 12 décembre 2026. Restent à regarder, si utile :
  Leduc, Lehoucq, Duquesnoy, Ramery, Debailleul, Chombart (noms courants, homonymes probables).
- Josse Benjamin Lepoutre : Leuridan cite au décès du père (1801) un fils « Constantin », 28 ans,
  commandant de bataillon ; peut-être Josse Benjamin sous un autre prénom. À vérifier dans
  l'acte de décès de Pierre-François Lepoutre (Linselles, 27 messidor an IX).
- Archives nationales, fonds « Décrets de naturalisation de l'année … » (sous-série BB/11) :
  le titre est trompeur. Ces boîtes mélangent naturalisations, réintégrations dans la qualité
  de Français, admissions à domicile, autorisations de servir à l'étranger, et aussi changements
  de nom et dispenses pour mariage. Un Français de la famille peut donc y figurer sans avoir
  jamais été étranger : lire le champ « Objet » de la notice avant de conclure. Autres cas
  possibles : enfant né en France d'un père étranger (belge, par exemple) avant la loi du
  26 juin 1889, Alsacien-Lorrain devenu allemand en 1871, Française ayant épousé un étranger.
- Arbre : Antoine Dillies et Marie Dupret apparaissent encore comme demi-frère et demi-sœur
  (Chrétienne Dubois, mère à 12 ans, dans l'arbre Favre) : pas de correction sûre sans acte.
  Bernadette et Gérard Émile van Hille apparaissent comme cousins germains (grand-père commun
  William van Hille) : à confirmer. Doublon possible de Pierre Delebecque
  à vérifier à Roubaix. 15 couples apparentés au 4e degré ou moins : liste dans le plan.
- Import des arbres Geneanet : il a fusionné deux personnes de même nom et mêmes dates
  (Peronne Delecourt n° 1 et n° 3 chez Favre) ; d'autres fusions de ce genre sont possibles.
- Registres matricules militaires (Archives des Côtes-d'Armor, `sallevirtuelle.cotesdarmor.fr`) :
  exploitables (parents, signalement, grades, citations, décorations). Le site n'est pas
  joignable depuis l'espace de travail de Claude (liste blanche réseau) : l'ouvrir dans le
  navigateur intégré, agrandir l'image (1968 × 3042) et la lire par morceaux. Code « degré
  d'instruction » : 0 illettré … 4 brevet de l'enseignement primaire, 5 bachelier ou plus.
- Théophile Pennehouat : date de décès à trancher (12 avril 1915 selon Mémoire des hommes,
  « constaté le 14 avril » selon le registre matricule).
- Gérard Émile van Hille (`gerard`) : commandant du « Pierre Guillaumat » selon Nils, **pas encore prouvé** (recherches du 12 décembre 2026). Identité : le fichier des décès de l'Insee (via acte-deces.fr) donne Gérard Émile Van Hille, né à Tourcoing le 19 septembre 1928, mort à La Baule-Escoublac le 9 janvier 2001 (concorde avec la famille : frère Dominique né à Tourcoing en 1930, parents en Loire-Atlantique) ; pas encore écrit sur la fiche. Le navire avait plusieurs commandants en relève : Daniel Rigolet (Wikipédia, d'après Asterie et Le Marin) y est embarqué du 15/01 au 03/03/1978, du 03/04 au 13/06/1978, du 10/08 au 21/09/1978 et du 13/11/1978 au 06/01/1979 ; les autres commandants (creux entre ces dates, puis 1979-1983) ne sont nommés nulle part en ligne. Preuves à chercher : (1) Le Marin, rubriques « Mouvements des long-courriers » et « Ceux qui embarquent » 1977-1983 (BU de Nantes, BnF ; peut-être en ligne via Infomer) ; (2) papiers de famille (livret professionnel maritime, relevé de navigation, photos) ; (3) relevé de services de marin (ENIM ou Affaires maritimes, accès des descendants à vérifier) ; (4) archives de la CNN chez Worms & Cie (wormsetcie.com) ; (5) AFCAN (bulletins, nécrologie 2001). Deuxième passe le 12 décembre 2026, nom absent de : aukevisser.nl (pages Pierre Guillaumat id38 et Prairial id37, seulement des photographes), marine-marchande.net (escale record du 4 juillet 1978 à Antifer), wormsetcie.com (recherche par moteur), afcan.org (pages Rigolet, AFCAN Informations n° 53 de mai 2001 lu en entier : pas de nécrologie), rapport IFMER sur les pétroliers géants (Le Marin du 24 mars 1978 interroge Roger Priser, commandant du Batillus). Troisième passe le 12 décembre 2026 avec Chrome : recherche interne du site Worms (« Hille » : 3 résultats sans rapport, « Vanhille » : 0, « Guillaumat » : 2 documents de 1949 et 1954) ; texte des bulletins AFCAN Informations n° 50 à 56 (juillet 2000 à janvier 2002) lu par programme dans le navigateur (couche texte des scans, lettres minuscules décalées de 14 codes) : aucun « Hille », « Guillaumat » ni « Prairial ». Méthode réutilisable : liste des PDF sur `afcan.org/afcan_informations/aiNN/`, flux décompressés avec `DecompressionStream('deflate')`. Rien n'écrit sur la fiche sans l'accord de Nils.
- Branche Certain, passe complète sur Filae (demande de Nils, 13 décembre 2026) : faite pour le XVIIIe siècle,
  les frères et sœurs de Joseph, ses enfants et les Saint-Requier (voir Journal). **Fait le 13 décembre 2026 au matin** : naissances de Marcel, Marie Jeanne et Gabriel (Paris 1er, 18 rue
  Montmartre), décès de Marcel (Caen 1918), garçon mort-né de 1901, décès de Marie « Taraine » (Neuilly 1932, table
  des successions), seconde épouse de Joseph Henri (Jeanne Odette Martineau, 1894-1980), décès de 1803 chez les
  Saint-Requier (24 novembre, 9 et 24 décembre) et naissance de Jean-Baptiste Alexandre (11 avril 1813). **Reste** :
  acte du second mariage de Joseph Henri (14 septembre 1932, pas indexé sur Filae), devenir de Jean-Baptiste Alexandre
  Saint-Requier ; à trancher sur image du mariage : Marie Jeanne (23 mars 1922 à la mairie du 7e selon la mention
  marginale, 25 mars dans l'arbre) et Gabriel (15 juin 1921 à Dreux selon la mention, 16 juin dans l'arbre) ; ne pas
  chercher les personnes nées après 1925 (vivantes possibles). Méthode efficace : adresse de recherche Filae avec filtres `pln`/`pfn` (conjoint),
  `mln`/`mfn` (mère), `fln`/`ffn` (père), `sy`/`ey` (années), `spi=1%2F` (état civil) ; ouvrir l'acte en suivant le
  lien de la ligne dans le même onglet (`location.href`), lire la page, puis `history.back()`. Relever l'en-tête
  de connexion de la page pour appeler le service `api2/search/Persons` directement a été refusé par le contrôle
  de sécurité : ne pas réessayer. À vérifier sur image : mariage de Joseph Henri (15 juin 1895 selon l'index,
  19 juin dans l'arbre) ; décès de Jean-Baptiste François (1826 : acte du 1er février, arbre au 30 janvier) ;
  première épouse possible de Jean-Baptiste François (1769) : Marie Anne Certain, morte en 1795.
- Album de famille « Album_Certain » (16 photos, téléphone de Nils, 13 décembre 2026) : photo 2 légendée
  « Angélique Dodet avec sa fille Marie Certain ». **Légende très probablement fausse** : robes à crinoline,
  manches pagode et petits cols blancs = années 1860 (vers 1860-1867), alors que Marie est née en 1877 et avait
  5 ans à la mort de sa mère ; la fillette paraît 10-12 ans, la jeune femme 17-20 ans. Hypothèse : Angélique
  jeune (née en 1847) vers 1864-1867 avec une fillette de la famille (sœur ou cousine non identifiée). Photo
  d'atelier (fond peint, draperie), pas une photo d'asile. L'étiquette de l'album donne aussi Joseph Désiré
  né le « 6/04/1834 » (l'acte : 5 avril). Rien déposé sur le site pour l'instant.
- Angélique Dodet fille unique ? (question de Nils, 13 décembre 2026) : inconnu. Parents mariés le 25 novembre
  1839, elle naît en 1847 : d'autres enfants sont probables (1840-1846 ou après 1847, peut-être morts jeunes). À
  chercher : fichier de l'état civil reconstitué de Paris (nom « Dodet », parents Dodet-Faucheron), tables
  décennales de Paris après 1860, Filae (Chrome injoignable ce jour), successions de Jean-Baptiste Désiré (1885) et
  de Victoire Pierrette Faucheron (1895, vente du 79 avenue de Clichy) : la liste des héritiers dira s'il y avait
  d'autres enfants.
- Continuer les recherches « Archives et faits » sur les membres décédés de la famille.
- Traiter les signalements de la table `corrections`.
- Envoyer le lien du site à la famille à Noël.
- Origines : corriger à la main dans `lib/originesLieux.js` un lieu mal rangé ; ajouter
  l'histoire d'une région (Lorraine, Franche-Comté…) si sa part grossit. Part « supposée »
  élevée (environ 80 %) : beaucoup d'ancêtres anciens n'ont pas de lieu dans la base ; ajouter
  des lieux de naissance la ferait baisser.

## Journal (le plus récent en haut)

- 2026-12-13, Nils : question « Angélique Dodet fille unique ? » : rien ne permet de le dire ; pistes notées (état civil reconstitué de Paris, successions de 1885 et 1895).
- 2026-12-13, Nils : photo de l'album Certain « Angélique Dodet avec sa fille Marie » examinée : mode des années 1860, donc pas Marie (née en 1877) ; photo d'atelier, pas d'asile ; noté dans les Pistes.
- 2026-12-13, Nils : roue, bouton « Voir l'autre occurrence » dans la fiche des implexes (centre la roue sur l'autre case de la personne, puis la suivante s'il y en a plus) ; la case touchée reste celle qui est entourée.
- 2026-12-13, Nils : fiche « Fils Certain (mort-né) » de 1832 retirée de l'arbre à sa demande (règle des fratries) ; l'acte est noté sur la fiche du père, Joseph Certain ; liens des parents et des 7 frères et sœurs nettoyés ; 2 916 personnes, aucun lien cassé, aucune autre fiche de mort-né trouvée. Fiche d'avant sauvegardée : `scripts/archives/2026-12-13-certain-mortne-1832.*`.
- 2026-12-13, Nils : avec Chrome et Filae, images lues : les trois enfants Saint-Requier morts en un mois (Honorine Désirée le 24 novembre 1803 à 6 ans et demi, Alexandre Julien le 9 décembre à 3 ans, Benjamin le 24 décembre à 20 mois ; père aubergiste) et naissance de Jean-Baptiste Alexandre (11 avril 1813) ; XXe siècle : naissances de Marcel, Marie Jeanne et Gabriel (18 rue Montmartre), mort de Marcel à Caen (93 rue Caponière, Bon-Sauveur), garçon mort-né de 1901, mort de Marie « Taraine » (Neuilly, 11 février 1932), seconde épouse de Joseph Henri. Deux dates de mariage à vérifier (mentions marginales). Trace : `scripts/archives/2026-12-13-saintrequier-1803.*` et `2026-12-13-certain-xxe.*`.
- 2026-12-13, Nils : témoins du mariage Certain-Dodet (Paris 17e, 1867) relus sur l'acte : Louis Lambert est « oncle de l'épouse » (mari d'Angélique Cécile Faucheron, tante d'Angélique Dodet) et Florentin Charlet « cousin de l'épouse » (fils unique de Marie Caroline Faucheron, « tante Charlet ») ; la fiche disait par erreur « de l'époux ». Corrigé, et un élément ajouté aux fiches des deux sœurs Faucheron. Trace : `scripts/archives/2026-12-13-temoins-1867.*`.
- 2026-12-13, Nils : nouvelle règle (voir Décisions) : une fiche pour chaque frère et sœur d'un ancêtre direct, sauf les mort-nés notés chez un parent. Appliquée à la fratrie de Marie Honorine Saint-Requier : 4 fiches créées (Jean-Baptiste Alexandre, né en 1813, marchand de vin ; Alexandre Julien, Benjamin et Honorine Désirée, tous trois morts en 1803), enfant sans prénom de 1796 noté chez le père, enfant sans prénom de 1901 noté chez Joseph Henri ; 2 917 personnes. Trace : `scripts/archives/2026-12-13-saintrequier-fratrie.*`.
- 2026-12-13, Nils : branche Certain complétée avec Filae : naissances de Léon (12 avril 1808), Nicolas (22 mai 1804), Euphrosine Alexandrine (12 mars 1827), Marie Honorine (10 octobre 1805) et Eugénie Marguerite Saint-Requier (20 novembre 1803), naissance de Louise Euphrosine (1841) enfin reliée ; mariage de Léon le 7 juin 1828 (et non 1825) ; décès de Jean (12 novembre 1873), d'Eugénie Marguerite (14 juillet 1873) et de Joseph Henri (Paris 7e, 23 octobre 1956, négociant) ; enfant sans prénom de Joseph Désiré mort en 1870 ; enfants de Jean et de Léon relevés (Joséphine Clarisse épouse Poupel est fille de Léon). Rien au XVIIIe siècle (registres de Bléville non indexés). Trace : `scripts/archives/2026-12-13-certain-filae-2.*`. Suite (XXe siècle) dans les Pistes.
- 2026-12-13, Nils : Angèle Désirée Certain morte au Havre le 30 novembre 1868 (index Filae) ; Louis Alphonse introuvable sur Filae après sa naissance (état civil, successions, arbres). Trace : `scripts/archives/2026-12-12-certain-angele-louis.*`.
- 2026-12-12, Nils : code d'accès au site (accord de Roman) : page du code avant toute page et toute donnée (`middleware.js`), code vérifié dans Supabase (migration `acces_site`, seul son haché est gardé), souvenir d'un an par navigateur. Niveau « porte d'entrée » : les tables Supabase restent lisibles avec la clé publique.
- 2026-12-12, Nils : fiche d'Eugénie Marguerite Saint-Requier créée (épouse de Nicolas Certain, sœur de Marie Honorine), reliée à ses parents, sa sœur et son mari ; pas de fiches pour les enfants (choix de Nils) ; 2 913 personnes. Trace : `scripts/archives/2026-12-12-saintrequier-eugenie.*`.
- 2026-12-12, Nils : Filae Premium (index état civil AD76) : décès de Florence Zélie (1841), Geneviève Poret (Bléville 1851), Léon (1868), Nicolas (1873) et Honorine Flore (1897), mariage de Nicolas avec Eugénie Marguerite Saint-Requier (Bléville 1824) ; enfants de Nicolas et d'Honorine Flore relevés ; 2 lectures anciennes de tables corrigées. Trace : `scripts/archives/2026-12-12-certain-filae.*`.
- 2026-12-12, Nils : Filae Premium : Angélique Dodet absente ; Filae n'indexe pas les tables de Rouen et du Havre pour 1883 (test fait) ; piste « Certain-Gardé » (Aisne, 1954) notée, sans doute une autre Marie.
- 2026-12-12, Nils : Filae avec son compte gratuit : lieux, dates et filtres réservés à Premium ; Angélique Dodet toujours introuvable dans ce qui est visible.
- 2026-12-12, Nils : Filae ouvert dans Chrome sans compte : Angélique Dodet introuvable dans ce qui est visible ; piste possible pour Marie Certain (morte en 1954 dans l'Aisne ?) ; compte Filae de Nils nécessaire pour aller plus loin.
- 2026-12-12, Nils : table des successions d'Angélique Dodet (1883) cherchée avec Chrome : bureau du Havre en ligne seulement à partir de 1944 ; Rouen 1er et 2e bureaux parcourus (lettre D, février à mai 1883) sans la trouver ; bureau de Saint-Étienne-du-Rouvray non identifié. Environ 20 images. Suite proposée : index Filae (voir Pistes).
- 2026-12-12, Nils : naissance de Marie Certain (« Taraine ») trouvée avec Chrome : Marie Joséphine Angélique, née au Havre le 17 novembre 1877 (acte n° 2741), parents marchands de fruits rue Saint-Jacques ; mariée à Paris 1er le 25 mai 1903 avec Jean Joseph Émile Éloi Daumy. Fiche mise à jour (nom, date, conjoint, 2 éléments), métier noté chez ses parents. Trace : `scripts/archives/2026-12-12-certain-marie.*`.
- 2026-12-12, Nils : avec Chrome, recherche interne du site Worms et lecture des bulletins AFCAN de juillet 2000 à janvier 2002 : rien sur Gérard van Hille ni sur le « Pierre Guillaumat ».
- 2026-12-12, Nils : deuxième passe sur les sites cités (Auke Visser, marine-marchande.net, Worms, AFCAN dont le bulletin de mai 2001, IFMER) : le nom de Gérard van Hille n'y apparaît pas ; détail dans les Pistes.
- 2026-12-12, Nils : recherche de preuves sur Gérard van Hille commandant du « Pierre Guillaumat » : rien en ligne qui le nomme ; identité trouvée (Insee : né à Tourcoing le 19/09/1928, mort à La Baule le 09/01/2001) ; relève des commandants documentée par Daniel Rigolet ; sources à consulter notées dans les Pistes.
- 2026-12-12, Nils : Gérard Émile van Hille aurait commandé le superpétrolier « Pierre Guillaumat » (1977-1983, Compagnie nationale de navigation, port du Havre) : souvenir de famille, non trouvé en ligne ; rien écrit sur sa fiche (voir Pistes).
- 2026-12-12, Nils : vérifié sur l'acte de naissance d'Angèle Désirée Certain (Le Havre, 1868, n° 1808) : les deux témoins, dont le grand-père Jean-Baptiste Désiré Dodet, rentier, sont « tous deux demeurant au Havre » (même ville que les Certain, adresse non donnée). Recherche Marie Certain et successions 1883 pas lancée : navigateur de l'appli et Chrome injoignables (Nils sur téléphone).
- 2026-12-12, Nils : question sur l'internement d'Angélique Dodet à Saint-Yon ; contexte et plan
  de recherche donnés dans la discussion, notés dans les Pistes. Rien d'ouvert.
- 2026-12-12, Nils : liens directs posés sur 36 éléments de plus (actes Certain des AD76 retrouvés
  par comparaison d'images, sans lire d'image ; livre de Leuridan sur Lillonum). Trace :
  `scripts/archives/2026-12-12-liens-directs.*`.
- 2026-12-12, Nils : règle des liens directs vers les documents ; 6 éléments corrigés (décès de
  Joseph Désiré Certain, Angélique Dodet, Marie Honorine Saint-Requier, Silénie Certain, table
  de 1895). Trace : `scripts/archives/2026-12-12-liens-directs.*`.
- 2026-12-12, Nils : `docs/SOURCES.md` complété (par département de l'arbre, recensements,
  successions, notaires, matricules, ANMT de Roubaix, Smyrne aux Archives diplomatiques,
  associations du Nord, des Yvelines, des Côtes-d'Armor, données ouvertes).
- 2026-12-12, Nils : liste des sources pour compléter l'arbre (index par nom, images d'actes,
  militaires, notaires, presse, données ouvertes) : `docs/SOURCES.md`.
- 2026-12-12, Nils : registres militaires de Pierre-François Lepoutre fils vérifiés : 48e de
  2e formation en GR 18 YC (pas en ligne a priori) ; GR 16 YC et 17 YC en ligne (voir Pistes).
- 2026-12-12, Nils : Pierre-François Lepoutre fils (`pf1773`, sergent-major au 3e bataillon de la
  48e demi-brigade en 1801) : son unité replacée dans son contexte (formée en 1796 avec le
  2e bataillon de volontaires du Nord, chef de brigade Arnaud, 48e de ligne en 1803). Trace :
  `scripts/archives/2026-12-12-lepoutre-48e.*`.
- 2026-12-12, Nils : recherche du devenir de Louis Alphonse, Florence Zélie, Angèle Désirée,
  Honorine Flore et du décès de Geneviève Poret arrêtée : les tables décennales du Havre ne sont
  pas utilisables à bas coût (voir Pistes). Rien trouvé par recherche web. Environ 8 images.
- 2026-12-12, Nils : décès lus en ligne : Joseph Désiré Certain (Le Havre, 3 juin 1888, n° 1916 ;
  déclaré par son neveu Arthur Charles Fornairon, musicien, fils d'Honorine Flore), Angélique Dodet
  (asile de Saint-Étienne-du-Rouvray, 25 février 1883, n° 65), Marie Honorine Saint-Requier (Le Havre,
  10 février 1895, n° 440). Découverte : Silénie Certain (prénom probable, 1811-1895), sœur de Joseph,
  veuve Bidaux, morte la veille de sa belle-sœur : fiche créée (2 912 personnes). Geneviève Poret
  morte entre 1850 et 1895, acte non trouvé. Environ 25 images. Trace :
  `scripts/archives/2026-12-12-certain-deces-2.*`.
- 2026-12-12, Nils : mariages des frères de Joseph Certain : Jean épouse Marie Madeleine Fauvel
  à Bléville le 25 novembre 1818 (acte lu ; Jean né le 22 février 1797, mère Geneviève Poret
  confirmée) ; Léon et Adélaïde Aglaé Gosselin à Sainte-Adresse, date de la table décennale
  (7 juin 1825) contredite par la table annuelle de 1825 ; Nicolas absent des tables de Bléville
  et de Sainte-Adresse (sans doute Le Havre ou Ingouville). Environ 30 images. Trace :
  `scripts/archives/2026-12-12-certain-mariages-freres.*`.
- 2026-12-12, Nils : premier acte de la liste n° 1 trouvé en ligne : décès de Jean-Baptiste
  François Certain (Bléville, 2 mars 1850, n° 15) ; Geneviève Poret vivante en 1850 ; Marie Rose
  Certain (1764-1850, fille de Jean-Baptiste Certain et Marie Geneviève Mollet), lien à établir.
  Trace : `scripts/archives/2026-12-12-certain-deces.*`.
- 2026-12-12, Nils : liste des autres sources possibles pour la famille Certain (AD76 et hors
  AD76), notée dans les Pistes, sans rien ouvrir.
- 2026-12-12, Nils : Angèle Désirée Certain (1868) n'est pas Marie « Taraine » : fiche créée
  (fille de Joseph Désiré Certain et d'Angélique Dodet) ; 2 911 personnes. Trace :
  `scripts/archives/2026-12-12-certain-angele.*`.
- 2026-12-12, Nils : les 7 derniers actes Certain lus (naissances 1825, 1829, 1834, 1836, 1839,
  1841, fiche Dodet 1847 ; 2 doublons écartés) : fiches de Louis Alphonse et Florence Zélie créées
  (2 910 personnes), métiers et âges précisés, Jean et Léon très probablement distincts. Trace :
  `scripts/archives/2026-12-12-certain-naissances.*`.
- 2026-12-12, Nils : analyse de la famille Certain (Le Havre, métiers du bâtiment et de la
  boisson, mortalité des enfants, ascension jusqu'au négoce parisien) et de la vie de Josse
  Benjamin Lepoutre, donnée dans la discussion ; deux enfants de Joseph repérés par les noms de
  fichiers (Louis Alphonse 1836, Florence Zélie 1839), actes pas encore lus.
- 2026-12-12, Nils : campagnes de Josse Benjamin Lepoutre relues sur l'état de services et
  contexte vérifié en ligne (fiche mise à jour, confiance 90) ; nouveau voyage sur la carte « de
  Linselles à la Catalogne ». Trace : `scripts/archives/2026-12-12-lepoutre-campagnes-verif.*`.
- 2026-12-12, Nils : famille Certain complétée : 7 fiches créées (4 enfants de Joseph Certain,
  3 frères), liens parents, enfants, frères et sœurs à jour ; 2 908 personnes. Trace :
  `scripts/archives/2026-12-12-certain-famille.*`.
- 2026-12-12, Nils : cote SHD de Josse Benjamin Lepoutre cherchée par le web, sans résultat ;
  recherche dans l'inventaire du SHD à refaire avec un navigateur.
- 2026-12-12, Nils : campagnes de Josse Benjamin Lepoutre datées et replacées dans leur
  contexte, ajoutées à sa fiche. Trace : `scripts/archives/2026-12-12-lepoutre-campagnes.*`.
- 2026-12-12, Nils : 7 actes Certain de plus (bans 1823, décès 1832, 1833, 1843, 1854, 1860,
  mariage Fornairon-Certain 1844) : métiers de Joseph (maçon, débitant de boissons, ramoneur),
  ses enfants et frères, Honorine Flore née le 12 février 1825 et mariée le 5 août 1844 à Jacques
  Fornairon, marin de Florensac ; Jean-Baptiste François facteur de la poste ; à vérifier : mort
  de Louis Alexandre Saint-Requier avant 1823, âge de Gabrielle Potel. Trace :
  `scripts/archives/2026-12-12-certain-actes.*`.
- 2026-12-12, Nils : coût mesuré de la lecture d'actes : environ 2 % de la session Pro par acte.
- 2026-12-12, Nils : actes lus : mariage de Joseph Désiré Certain et Angélique Dodet (Paris 17e,
  8 août 1867, contrat Me Jozon, témoin Pierre Durecu, patron des bateaux de sauvetage) et
  naissance d'Angèle Désirée Certain (Le Havre, 4 septembre 1868 ; père marchand d'huîtres en
  gros) ; mari d'Honorine Flore Certain identifié : Jacques Fournairon, marin. Trace :
  `scripts/archives/2026-12-12-certain-dodet.*`.
- 2026-12-12, Nils : Josse Benjamin Lepoutre, décès « 11 mai 1852 » (note du dossier Léonore,
  lecture probable) ; Joseph Certain né le 2 décembre 1799 à Bléville (acte d'an VIII, la date
  du 3 était celle de la déclaration) ; *Histoire de Linselles* (Leuridan) : Louis-François
  Lepoutre (1776-1834, négociant, fondateur des Carmélites de Roubaix), mandats de
  Pierre-François (député, maire 1791-1792), Pierre-François fils sergent-major à la 48e
  demi-brigade en 1801, Constantin échevin 1750-1756, Jacques Destombes à vérifier.
  Trace : `scripts/archives/2026-12-12-linselles-certain.*`.
- 2026-12-11, Nils : dossier Léonore de Josse Benjamin Lepoutre en cours de lecture (services
  1791-1814, chevalier de la Légion d'honneur en 1815) ; reprise programmée le 12 décembre.
- 2026-12-11, Nils : question sur les « Décrets de naturalisation de l'année 1885 » (BB/11) :
  explication notée dans les Pistes (le fonds contient bien plus que des naturalisations).
- 2026-12-11, Roman : lieux gardés en photo de profil faute de mieux (choix de Roman) ; 17
  portraits d'ancêtres directs trouvés sur Geneanet (arbre « madrier ») et déposés dans les
  galeries ; livre des lettres de Joseph Lepoutre ; `deposer-document` accepte la galerie.
- 2026-12-11, Roman : question des portraits étudiée (189 personnes photographiables, dont 97
  en lignée directe ; recherche assistée Geneanet/Gallica, essai sur Gabriel Certain) ;
  proposition de retirer les lieux de la photo de profil, en attente.
- 2026-12-11, Roman : étape B lancée : table `images`, galerie et photo de profil sur la
  fiche, moissonneuse Supabase (portrait Wikidata, image du lieu de naissance et de décès),
  tâche de nuit limitée à la lignée directe jusqu'à la génération 6 ; essai sur les 23
  personnes des générations 0 à 3 (23 avec une image de lieu, aucun portrait). Vérifié en
  ligne sur la fiche d'André Paul van Hille (église de Capinghem en profil, 2 vignettes).
- 2026-12-10, Roman : moissonneuse dans Supabase décidée ; objectif précisé (photo de profil
  + galerie par personne, ordre lignée directe proche, faits marquants, autres) ; plan B
  détaillé dans `docs/PLAN-ARCHIVES.md`. Rien codé.
- 2026-12-10, Roman : étape A appliquée dans Supabase (migrations `documents_et_trouvailles`
  et `jeton_depot`, fonction `deposer-document` déployée) ; image du registre matricule de
  Théophile Pennehouat affichée sur sa fiche avec le badge « sûr ».
- 2026-12-10, Roman : arbre corrigé dans la base (doublon Courouble fusionné, Peronne Delecourt
  un seul mari, mère de Péronne Facon inconnue) ; étape A codée (images et indice de confiance
  sur la fiche, retrait par code, `noindex`, dépôt automatique par GitHub Actions et fonction
  Supabase), migration et fonction pas encore appliquées dans Supabase (confirmation annulée).
- 2026-12-10, Roman : plan archives validé (images publiques non indexées sans code, textes
  publics, ajout automatique avec indice de confiance, lecture par Claude sans clé API,
  recherche assistée sur Geneanet, image représentative par personne) ; 3 couples
  « frère et sœur » vérifiés sur la source, corrections proposées. Rien codé.
- 2026-12-10, Roman : plan « archives et images » (`docs/PLAN-ARCHIVES.md`) d'après les
  étapes de Nils ; images d'archives privées décidées ; comptes sur l'arbre (1 571 actes
  datés et situés, 15 couples à dispense, 3 erreurs probables). Rien codé.
- 2026-12-10, Roman : carte, nouveau mode « Origines » (origines potentielles en % par région
  et arrivées de peuples estimées) ; onglet « Déplacements » renommé « Trajets » pour la place.
- 2026-12-10, Roman : idée « Origines probables » (origine des lignées et mouvements de
  population) étudiée et notée dans « Pistes » ; rien codé.
- 2026-12-09, Nils : roue, pastilles jaunes « à savoir » supprimées (légende adaptée) ;
  elles restent dans la vue Arbre.
- 2026-12-09, Nils : Théophile Pennehouat, « frère très probable de Paul » remplacé par « frère
  de Paul » (parents nommés par le registre matricule), avec l'accord de Nils.
- 2026-12-09, Nils : archives, registre matricule de Théophile Pennehouat (Côtes-d'Armor,
  Guingamp classe 1914 n° 87) : parents confirmés, signalement, grades, citation et croix de
  guerre, écart sur la date de décès (6 éléments ajoutés à `persons.archives` et à la copie de
  secours `public/data/people.json`).
- 2026-12-09, Nils : roue, tailles harmonisées par couple de parents (Bernadette = Gérard
  Émile, François Certain = Monique Pennehouat) et par fratrie (une seule taille pour les
  frères et sœurs, sauf ceux qui manquent de place).
- 2026-12-09, Nils : roue, tailles de texte homogènes (échelle de quelques tailles de
  référence au lieu d'une taille par case : Éric, Roselyne, Germaine ne sont plus énormes) ;
  noms longs sur deux lignes (parents de Carole lisibles).
- 2026-12-09, Nils : roue, fratries présentées comme sur l'ancien site (parents au-dessus de
  toute la fratrie, frères et sœurs lisibles à côté de l'ancêtre) ; l'arbre ancien garde
  l'ancienne géométrie.
- 2026-12-09, Nils : roue, noms des branches supprimés (jugés pas jolis autour du
  cercle) ; « Vue globale » cadre de nouveau la roue au plus près.
- 2026-12-09, Nils : roue, noms des branches déplacés à l'extérieur, au bout de chaque
  branche, tout autour du cercle (ils ne cachent plus les noms des cases) ; marge autour de la
  roue en « Vue globale ».
- 2026-12-09, Nils : premier push direct sur `main` réussi (commit 27df431, ligne de test) ;
  Vercel l'a publié (« Deployment has completed », donc Ready et non Blocked) et le contrôle
  GitHub `claude-md` est passé.
- 2026-12-09, Roman : onglet « Roue » renommé « Arbre » (formes Roue, Arbre, Ancien) ; arbre
  ancien plus complet (dôme, branches rayonnantes, feuillage, étiquettes compactes plus
  nombreuses, Carole et Olivier toujours lisibles) ; fluidité (image figée pendant les
  mouvements, calculs à la demande, constellation au repos).
- 2026-12-09, Roman : dépôt confirmé public ; Nils est Administrator sur Supabase et a déjà
  sa discussion Claude. Reste à tester son premier push direct.

- 2026-12-09, Roman : dépôt passé en public pour que Nils publie seul ; règles de mémoire
  partagée à chaque message ; guide `docs/DEMARRAGE.md`, instructions de projet
  `docs/INSTRUCTIONS-PROJET-CLAUDE.md`, contrôle GitHub Actions et rappels Claude Code.
- 2026-12-09, Nils : roue, nom complet + dates + fonction + conjoint sur toutes les cases à
  toutes les échelles (taille du texte liée à la case et non plus au zoom, texte le long de
  l'arc dans les grandes cases du centre). Création de la première version de ce fichier.
- 2026-12-09, Roman : apparence « ancien » (arbre à l'encre sur parchemin) ; roue recalculée
  (chaque enfant sous ses deux parents) ; vue globale avec noms de branches ; photos (envoi
  groupé, validation par code, import par adresse web) ; vue Arbre classique.
- 2026-12-08, Roman : mise en ligne du site à partir de l'artefact Claude ; couleurs par
  lignée ; récits par siècle ; archives et faits (deux séries).
