# Technique et détail de l'état du site

Ce fichier fait partie de la mémoire partagée du projet. Il n'est pas relu à chaque message : l'ouvrir quand le sujet le demande. Le résumé est dans `CLAUDE.md`.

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
- Roue : `components/Roue.js` + `lib/roue.js` ; branches en cartes : `Branches.js` ; `lib/wheelLayout.js` ne sert qu'aux lignées
  (voir « Roue et mise en page depuis le 23 décembre 2026 » ; ce qui parle plus bas de `Wheel.js` et `Tree.js` est ancien).
- Autres onglets : `MapView.js` (carte ; mode « Origines » avec `lib/origines.js` et
  `lib/originesLieux.js`), `Lignees.js` + `lib/lineages.js`,
  `Recits.js` + `lib/recits.js`.
- `Fiche.js` : fiche d'une personne (archives et faits, photo, signalement d'erreur).
  Synthèses, dans « Sa vie » : `public/data/syntheses.json` (`{ id: [paragraphe, …] }`, 143 personnes le 24 décembre 2026), lu une fois à la première fiche ouverte ; pas dans la base Supabase. Avec une synthèse, `an` (« À savoir ») et `note` ne s'affichent pas, mais restent dans la base (sauf la petite phrase de Gérard et Bernadette) ; `unc` (« Incertain ») s'affiche toujours. Sans synthèse, ou fichier illisible : `an` et `note` comme avant.
  Les parties repliées sont des `Volet` (voir « Fiche repliée, croix et panneaux », à la fin).
- Photos : `PhotosEnvoi.js` (`/photos`), `PhotosValider.js` (`/photos/valider`),
  `app/api/photo-url/route.js` (import depuis une adresse web).
- `app/api/arbre/route.js` : données depuis Supabase (cache de 2 minutes). Réponse allégée par `lib/transport.js`
  (`alleger` au serveur, `retablir` dans le navigateur) : Vercel refuse plus de 4,5 Mo ; 2,2 Mo le 24 décembre 2026.
- `lib/evenements.js` : ajoute à la carte les naissances et décès des fiches absents de la table `events`, si le lieu est dans `places`.
  Branche des personnes absentes de `wheels.json` : calculée dans `buildModel` (`lib/model.js`).
- `lib/model.js`, `lib/peopleIndex.js`, `lib/colors.js` : modèle, recherche, couleurs.
- `lib/names.js` : noms courts (premier prénom + nom, nom repéré grâce au nom du père ou aux
  particules) et nettoyage des étiquettes de la roue (`cleanLines` : retire « ép. … », « x … » et
  tout ce qui suit). Roue (15 décembre 2026) : une taille par cercle, réglée sur les cases des
  ancêtres (`RING_OK` = 80 % doivent tenir) ; les cases trop étroites passent ensemble à une
  taille plus petite de la même échelle ; jamais plus grand qu'au cercle intérieur.
- Icônes : `app/icon.png` et `app/apple-icon.png`, régénérées par `python3 scripts/icone.py .`
  (cairocffi) ; laissées hors du code d'accès dans `middleware.js`.
- Build local : dans un bac à sable sans accès à Google Fonts, `next build` échoue sur
  `next/font` ; on vérifie en remplaçant les polices de `app/layout.js` le temps du build,
  sans l'envoyer (Vercel, lui, télécharge les polices).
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

## État du site en détail (au 13 décembre 2026)

- Accès : depuis le 12 décembre 2026, une page demande le code d'accès (une fois par
  navigateur et par an) avant d'ouvrir le site.
- Onglets (depuis le 25 décembre 2026) : Arbre (Roue, Branches, Portraits, Métiers, Lignées), Carte,
  Anecdotes (`#v=recits`). Envoi et validation des photos sur `/photos` et `/photos/valider`.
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
- Implexes sur la roue (13 décembre 2026, demande de Nils) : quand la personne a plusieurs cases (ancêtre
  redessiné ou case « déjà présent(e) »), la fiche montre « Voir l'autre occurrence » (« Voir l'occurrence
  suivante » s'il y en a plus de deux) ; le bouton centre la roue sur la case suivante et l'entoure. La roue
  retient la case touchée (`S.selW`), et `focusOther` / `count` sont exposés par `Wheel.js`. Seulement dans la
  forme Roue (pas Arbre ni Ancien). 730 personnes ont plusieurs cases dans la roue complète.
- Roue sans noms de branches (supprimés le 9 décembre 2026 : ni sur les cases, ni autour du
  cercle, jugés pas jolis) : seuls les noms des personnes sont écrits.
- Arbre ancien (`components/Crown.js`) et `lib/canvasFrame.js` : supprimés le 23 décembre 2026 (demande de Roman) ; dans l'historique git
  jusqu'au commit `6e1938c`.
- Forme Arbre, ergonomie (20 décembre 2026, Roman) : en vue d'ensemble, les étiquettes de branche sont
  cliquables (`S.branchHits`, `zoomBranch` : zoom animé jusqu'à des noms lisibles, branche entière si elle tient,
  sinon sa base en bas de l'écran) ; double toucher sur le fond = zoom × 2 animé (`zoomAnim`) ; aide « Touchez un
  nom de branche… » dessinée en bas ; sur téléphone, étiquettes plus petites et seuils abaissés (96 / 54 px) ;
  `panelInset()` : le cadrage (« Vue globale », ouverture) évite le panneau des réglages ouvert sur grand écran.
  Légende « Familles alliées » fermée : compacte sur téléphone. Mesures (local, Playwright) : 60 images/s en glissant
  et zoomant sur ordinateur ; processeur ×4 plus lent façon téléphone : 57 à 60 images/s, redessin net de la roue
  5 à 25 ms (75 ms à l'ouverture) ; pas de goulot de dessin à corriger.
- Pastilles jaunes « à savoir » (personne avec une anecdote `anecdote` ou un récit) : retirées
  de la roue le 9 décembre 2026 ; elles restent dans la vue Arbre (`Tree.js`), et la légende
  ne les mentionne que pour cette vue.
- Carte, « Voyages remarquables » (`public/data/voyages.json`, fichier statique, pas dans la
  base) : Wibaux, Canterbury, Smyrne, Florence et, depuis le 12 décembre 2026, les campagnes de
  Josse Benjamin Lepoutre (12 étapes, points au cœur de chaque théâtre d'opérations).
- Carte, modes Lieux, Trajets (`migrations`) et Origines, décrits dans `CARTES` (`MapView.js`). Depuis le 24 décembre 2026, plus de mode Berceaux : la liste est
  dans le panneau de Lieux, les grands voyages dans celui de Trajets. Trajets : une flèche par couple de lieux et par branche, épaisseur = nombre de personnes ; couche
  `moves-doigt` transparente et large pour toucher un trait. Texte d'une flèche touchée : `lib/trajets.js` (titre « Une famille / Une vie / Plusieurs trajets, de … à … »,
  distance, puis une phrase qui dit toujours qui est né où ; `gen` = d'un parent à son enfant, `vie` = deux étapes d'une vie). Un berceau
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
- Fiche, photo de profil et images (`galerie`, `lib/photos.js`) : la photo du haut est seulement une photo ou un portrait de la personne,
  jamais un document ni une œuvre (sinon « Ajouter sa photo »). La rangée de « Sa vie » ne montre que les villes et villages (`kind` = `lieu`), chacun avec son nom ;
  les autres portraits ont leur propre rangée. Un document de la table `images` se montre dans « Archives et faits », sous le premier élément qui a la même
  adresse (`url` = `u`), sinon en bas de la liste avec sa légende ; le mot « Document » n'est jamais affiché seul (demande de Nils, 24 décembre 2026).
  Toucher une image l'agrandit, avec légende, source, licence, confiance et retrait par code (`retirer_image`).
- Fiche, « Archives et faits » : un élément peut porter `img` (image du compartiment
  `documents`, affichée directement, clic = pleine taille) et `conf` (badge « sûr » 80+,
  « probable » 50-79, « à vérifier » sinon). Lien « Ce n'est pas la bonne personne ? » : retrait
  avec le code admin. Site non indexé (`robots.txt`, balise `noindex`). Premier élément avec
  image : registre matricule de Théophile Pennehouat (`pen_p_sib1`, confiance 95), vérifié en
  ligne le 10 décembre 2026.
- Archives et faits : premières séries (une quinzaine de personnes, puis Wibaux et Bouchard),
  puis registre matricule de Théophile Pennehouat (`scripts/archives/2026-12-09-pennehouat`).

## « En cours » en détail (au 13 décembre 2026)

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

## Métiers (18 décembre 2026, Roman)

- Onglet « Métiers » (`components/Metiers.js`), calculs dans `lib/metiers.js` : le métier vient du champ
  `job`, sinon du début de la note s'il nomme un métier (17 personnes). Mots-clés -> métier + secteur
  (10 secteurs de travail ; « Vivait de ses biens » et « Au foyer » à part). Secteur principal = premier
  métier cité. Charges (échevin, bailli, lieutenant, maire…) comptées à part.
- Sections : barres par secteur (parmi ceux qui travaillaient), tableau secteur x siècle de naissance
  (une seule teinte ; colonne grise si moins de 10 personnes), branche par branche (`model.branchOf`),
  métiers fréquents, femmes, père-enfant (même secteur, même métier), charges, non-travail.
- Pour ajouter un mot : une ligne dans `MOTS` (ou `CHARGES`) de `lib/metiers.js`.
- En-tête : la recherche passe sous les onglets jusqu'à 1 360 px de large (6 onglets).

## Roue et mise en page depuis le 23 décembre 2026 (Roman)

Remplace, dans les parties plus haut, tout ce qui parle de l'échelle `STEP`, de `RING_OK`, du trait sous 2,2 px et de
« une taille par cercle ».

- Troisième version (23 décembre 2026 au soir) : une image fixe, avec un vrai zoom et un vrai déplacement. La deuxième (zoomer =
  changer de roue) a été refusée par Roman : « on ne sait jamais où on est ». Ne pas y revenir.
- Géométrie : `lib/roue.js` (`construireRoue`), en pixels au zoom 1 (rayon `R` = place libre). Cercles 1 à 3 (`droit`) : parts
  égales. Au-delà, `placer` : des cases de même largeur sur un même cercle (`w[g]`, d'après le cercle le plus chargé), jamais l'une sur
  l'autre, et chaque couple tiré le plus près possible au-dessus de son enfant (moindres carrés, cercle après cercle). Si deux familles
  voisines se croisent quand même, leurs traits passent à des hauteurs différentes (`etage`). `poids` : l'épaisseur est presque la même
  jusqu'à la sixième génération, puis diminue (à l'écran) ; `sienne` : jusqu'au huitième cercle, chaque case a au moins 60 à 86 % de sa part du tour ; `pousser` compte les vrais cercles ;
  à l'écran, les cercles du centre ne prennent qu'un peu plus de la moitié du rayon (`PLACE`, `serre`). `lire` = cercles écrits dès
  l'ouverture (`lireMax` : 3 à l'écran, 6 pour l'impression, qui garde des noms à taille normale). Une case :
  `{ id, key, g, kind, role, enfant, etage, a0, a1, mid, r0, r1 }` ; `kind` : 0 ancêtre, 1 frère ou sœur, 2 déjà dessiné ailleurs, 3 parent
  inconnu. Essayé et écarté : couples exactement centrés (cases trois fois plus petites).
- Un seul côté : `cote` dans `App.js` (`null`, « carole », « olivier », adresse `#c=`) ; la roue a alors ce centre, et `pre` (« c » ou « o »)
  complète les clés des cases.
- Clé d'une case = chemin depuis le centre (`p` père, `m` mère ; `c` ou `o` au début pour le couple ; `/n` pour un frère). Chemin complet
  d'une personne : `cleDe`, `suivre`. Dans `App.js`, `lieu = { root, cle }` ne sert plus qu'aux branches ; `selCle` = case choisie.
- `components/Roue.js` : vue `{ s, x, y }` (zoom, décalage du centre). `seuil(gr)` = zoom où les noms d'un cercle tiennent à 13 px ;
  avant, le même texte est dessiné plus petit (un trait sous 4 px, rien sous 1,9 px) ; après, la case se complète. `SMAX` est la
  limite du zoom, la même partout (`plafond`, qui l'arrêtait plus tôt près du centre, a été retiré le 25 décembre 2026). `suit` ramène le nom d'une grande case
  dans la partie visible, mais seulement une fois le mouvement fini (`S.bouge`), lentement, et s'il ne se voyait plus. `borner` : la roue ne quitte pas l'écran et revient à sa place en dézoomant. `montrer` amène une case à
  l'écran, `cadrer` montre une personne avec autant de générations d'ancêtres que l'on peut en lire. `onVue` dit à `App.js` ce que
  l'on regarde. `touchend` est annulé : sinon le téléphone envoie un second toucher à la fiche qui vient de s'ouvrir.
- Barre et colonne (24 décembre 2026, `App.js`) : `barre` = hauteur de la barre de choix (60, ou 100 sur deux lignes si la place manque) ; `colonne` = la colonne de
  gauche (`COLONNE` = 276 px, marge comprise) est affichée ; sinon (`strip`, `serre`), le lien passe en ligne sous la barre ou dans la fiche. `inset` dit à la roue la place libre ;
  `H.B` (`Roue.js`) = étendue vraiment dessinée, pour centrer la roue. Couleurs : `colorMode` (`branches` au départ, ou `lignees`), gardé dans `roue-couleurs`.
  `components/Legende.js` = sens des couleurs ; `components/Icone.js` = toutes les icônes.
- Style (24 décembre 2026, règles dans `DESIGN.md`) : jetons en haut de `app/globals.css` (`--nuit`, `--eau`, `--jaune`, `--terre`, `--lien`, `--pere`, `--mere` ; formes `--r`, `--rg`, `--rond` ; ombre `--pose`), cases arrondies : `tracer` (`Roue.js`), polices dans `app/layout.js`, couleurs des branches et des
  familles dans `lib/colors.js`, `lib/lineages.js` et `lib/origines.js` (à changer ensemble). Photos de la roue : `avecPhoto` (`Roue.js`) place un rond dans une case
  dont les voisines n'en ont pas, en écrivant le nom jusqu'à 1,4 fois plus petit ; le nom reste toujours entier.
- « i » des récits : `components/InfoRecit.js` (bouton, et ligne dorée de la fiche), dessiné dans `Roue.js` (`coin` cherche une place libre ; rien quand la case est
  trop petite ; `recitSous` = le toucher). Liste : `model.noticesBy[id]`, le récit qui cite le moins de monde d'abord. Pour l'ajouter à quelqu'un : mettre son identifiant
  dans `ids` du récit. Champ `sujet` (liste d'identifiants) : pour ces personnes, ce récit passe devant tous les autres. `lireRecit` (`App.js`) ajoute une étape à l'historique : le retour ramène à la personne.
- `lib/names.js` : `prenom` et `shortName` (prénom double, homonymes distingués, calculés une fois pour tout l'arbre).
- Téléphone (760 px et moins) : voir « Téléphone : onglets, petite fiche et photos » à la fin de ce fichier. Le mode de la carte (`mapMode`) est dans `App.js` ;
  le panneau de la carte montre les trois choix et leur phrase, le reste est replié (`.map-panel.court`).
- `lib/texteRoue.js` : taille du texte, coupe des noms, place d'un texte et d'une photo dans une case.
- `components/Repere.js` : toute la roue en petit, avec le cadre de la vue (`vue(v)`) ; y toucher ou y glisser déplace la roue (`aLEndroit`).
  `components/Branches.js` : les mêmes ancêtres en
  cartes (HTML), 2 à 4 générations selon l'écran, bouton « … ancêtres » au bout des lignes ; de gauche à droite, ou de bas en haut
  sur téléphone.
- `components/Fil.js` + `filDe` / `auDessus` (`lib/model.js`) : le fil écrit, en liste ou en ligne ; `cle` = le chemin exact suivi.
- `model.roueDe({ root, avail, rond, fratries, bord, lireMax })` donne la roue et la garde en mémoire. Avec les frères et sœurs, les
  3 125 personnes du 23 décembre 2026 y sont toutes, chacune avec son nom ; `locate` (`App.js`) les affiche au besoin.
  `wheelLayout.js` ne sert plus qu'aux
  lignées. Supprimés : `Crown.js`, `canvasFrame.js`, `Wheel.js`, `Tree.js`, `roundLayout.js`, `fullLayout.js`, `treeLayout.js`.
- Ronds de profil : `lib/photos.js` (`portraitDe` = photo validée, sinon meilleur `portrait` ou `photo` de confiance 50 et
  plus, ceux dont le visage est cadré d'abord ; `cadrage` = style CSS), `components/Rond.js` (fil, carte du téléphone),
  `disque` dans `Roue.js` (roue, visage toujours droit). Cadrage : `images.details.visage = { x, y, r }`, centre du visage
  en part de la largeur et de la hauteur, rayon en part de la largeur ; à remplir à chaque portrait ajouté, sinon le haut
  de l'image est pris. `rond` dans `construireRoue` réserve la place du rond (`caser` : à côté, au-dessous ou au bout du
  texte). Réglage gardé : `roue-photos`.
- Fiche (`components/Fiche.js`) : `enOrdre` trie une copie de `arc` sur `d` et garde `pos`, la place dans la base (« Retirer » s'en sert) ;
  `minuscule` écrit `job` entre parenthèses sous les dates.
- Textes lisibles (23 décembre 2026) : `lib/model.js` : `enClair` (abréviations de dates en toutes lettres), `years(p, true)`
  (version longue ; la courte reste sur la roue), `sous` et `epoque` (rois, présidents, Flandre en phrase), `auDessus` (nombre
  d'ancêtres et lignée la plus longue). `lib/names.js` : `USUEL` = prénom d'usage. Carte : `enFrancais` (noms du fond de carte),
  `OUEST` (cadrage du téléphone), panneau replié (`plus`, classe `court`), `padOf(panel)`. `Rond` et la galerie n'affichent
  rien si une image ne se charge pas. Fiche : liens « Retirer » cachés tant qu'on n'a pas touché « Un élément ne concerne pas
  cette personne ? ».

## Onglets (trois depuis le 25 décembre 2026, Métiers est dans l'Arbre), portraits, « Ce jour-là », récits illustrés, impression, souvenirs (23 décembre 2026, Roman)

- `App.js` : `VIEWS` = les trois onglets ; `SOUS` = la barre de l'onglet Arbre ; `DANS_ARBRE` = vues qui en font partie
  (`roue`, `portraits`, `lignees`) ; les anciens liens `#v=lignees` marchent ; `#v=ciel` (Constellation, supprimée le 25 décembre 2026) ouvre la roue. Roue ou Branches = `shape`. Sous 420 px de haut (téléphone couché), la roue passe à droite (`bas`).
- `components/Portraits.js` : visages par génération (`niveau` : générations au-dessus de Carole ou d'Olivier), puis les ancêtres
  proches sans photo.
- `lib/cejour.js` : `dateExacte` lit « 23 déc. 1903, Capinghem » ; `ceJour` donne le jour même, sinon le prochain jour où il s'est
  passé quelque chose (238 dates exactes le 23 décembre 2026). `components/CeJour.js` : bloc dans Récits, ligne à côté de la roue.
- Récits : `imagesDuRecit` (`lib/recits.js`) : portraits des `ids` (trois au plus), sinon un document, sinon la vue du lieu nommé
  dans le titre ou plusieurs fois dans le texte (`vuesDesLieux`, `COURANT`). Précédent et suivant suivent la liste affichée.
- `components/Imprimer.js` : page A4 ou A3 dessinée dans un canevas (`Roue` hors écran, propriété `finesse`, méthode `dessin()`
  qui attend les photos), puis image ou impression (`@page` et `.impression-page` dans `globals.css`). Les photos sont
  redemandées avec `?impression` et `crossOrigin` : un site qui refuse donne une silhouette.
- Souvenirs : table `souvenirs` (migration `20261223135202_souvenirs`), sans aucune règle d'accès : lecture et écriture seulement par
  fonctions. `souvenir_creer`, `souvenir_confirmer`, `souvenirs_de` vérifient le jeton du code d'accès (appelées par
  `app/api/souvenirs/route.js`, qui lit le témoin `acces`) ; `souvenirs_en_attente`, `moderer_souvenir` vérifient le code de validation.
  Fichiers : compartiment `souvenirs` (25 Mo, types limités), dépôt possible seulement à l'adresse réservée par
  `souvenir_creer`, pendant 3 heures (`depot_souvenir_ok`) ; adresses impossibles à deviner, jamais listées. États : `envoi`,
  `en attente`, `validé`, `refusé` ; rien n'est effacé. `components/Souvenirs.js` : affichage, formulaire, enregistreur (20 minutes).

## Widget du jour (23 décembre 2026, Roman)

- Dossier `widget-du-jour/` : `modele.js` (dessin, repères `@DATES@` et `@FAITS@`), couleurs copiées de `lib/colors.js`, à changer ensemble, `faits.json` (79 faits), `faire.mjs` (fabrique `widget.js`
  à partir de `public/data/` et de `lib/`, pour avoir les mêmes noms que la roue), `widget.json`, `preview.json`, `look.json`. Étapes : `LISEZMOI.md`.
- Le widget ne se connecte à rien : les dates sont écrites dedans. Il ouvre le site avec `#p=<id>` (personne) et `#v=recits&n=<début du titre>` (récit ;
  `adresse` et `recitVoulu` dans `components/App.js`, même règle d'écriture dans `faire.mjs`).
- Chaque compte Claude a son propre artefact (type « iPhone widget ») ; un widget ne se partage pas.

## Appliquer un gros lot et ranger des images libres (24 décembre 2026)

- Gros lot : pousser le JSON sur GitHub, le faire lire par la base avec `net.http_get` (adresse avec le numéro du commit), vérifier son `md5` dans `net._http_response`, puis l'appliquer en une requête.
  Requête toute prête pour des fiches (26 décembre 2026) : `scripts/sync/lot.sql`. Elle ajoute aux listes sans rien écraser, et ne change une date que si l'ancienne est toujours là. Le JSON peut être envoyé sur une branche temporaire (`roman/lot`, message avec `[skip ci]`).
  Récits : donner aussi `id` (= `ord` + 1) dans l'insertion, car le compteur `notices_id_seq` est en retard sur la table (24 décembre 2026).
- Images libres : fichiers dans `public/images/personnalites/`, adresse complète du site dans `images.path`. Wikimedia répond 429 si l'on va trop vite : un `User-Agent` clair et 12 secondes entre deux images.

## Personnalités liées (24 décembre 2026)

- `lib/personnalites.js` : une entrée par personnalité (nom, dates, qui, type de lien, sûreté, début du titre du récit, source) et `l`, la liste `[identifiant, lien vu depuis lui]`. Un identifiant absent est ignoré dans la liste.
- `components/Personnalites.js` : `EtoilePerso` (cartes ; `long` = bouton avec le nom, petite fiche du téléphone), `BlocPerso` (fiche), `ToutesPerso` (bouton de la liste) ; une seule fenêtre `<dialog>`.
- Images : champ `img`, une liste `{ f, t, c, u, v }` = fichier dans `public/images/personnalites/`, légende, crédit (auteur et licence), page d'origine, cadrage `{ x, y, r }` (centre du visage en part de la largeur et de la hauteur, rayon en part de la largeur) ; sans `v`, l'image est montrée entière (armoiries, tombe, objet). La première sert de vignette ; toucher l'ouvre sur place. Les récits dont le titre commence par `n` les montrent aussi (`imagesDuRecit`, quatre images au plus).
- `borner(v)` (`lib/photos.js`), à mettre dans `onLoad` : ramène un cadrage qui dépasserait du bord de l'image.
- Wikimedia : essais serrés = attente de 10 minutes (`retry-after: 600`). Demander les largeurs standard (960), une image à la fois, 50 secondes après un refus.


- Images d'un récit : champ `img` facultatif dans le récit, une liste `{ f, t, c, u }` = fichier (`/images/…`, dossier `public`), légende, crédit, page d'origine.
  Elles passent après les portraits des personnes du récit (quatre images au plus), entières, et s'ouvrent en grand au toucher (`imagesDuRecit`, `lib/recits.js`).
- `images.path` accepte aussi un fichier du site (`/images/roubaix/…`), en plus du compartiment `documents` et des adresses web (`docUrl`, `lib/photos.js`).

## Recherche dans tout le site (24 décembre 2026, Roman)

- `lib/recherche.js` (`chercher`) : personnes (`searchPeople`, `lib/model.js`), récits, et textes des fiches (`arc`, `an`, `note`, `dec`), préparés
  une seule fois à la première recherche (environ 50 ms, puis 2 à 15 ms). Le début du mot suffit, sans accents, pluriel compris. Un acte copié sur
  plusieurs fiches ne donne qu'une réponse, chez la personne la plus proche. `extrait` = le passage, avec les mots trouvés.
- `components/Recherche.js` : le champ et les trois groupes ; le mot reste écrit après avoir ouvert un récit ou un passage, pour lire les autres.
- `cible` (`App.js`, `Fiche.js`) : l'élément de la fiche à montrer ; `data-pos` = sa place dans `arc`, ou « savoir », « note », « distinctions ».

## Questions à poser en famille (24 décembre 2026, Roman)

- `lib/questions.js` : les questions, par famille : `[identifiant, question, ce que l'on sait, champ]`. Avec un champ (`job`, `d`, `photo`), la question
  disparaît quand la fiche est remplie ; sinon l'enlever à la main quand on a la réponse. `components/Questions.js` : la page (vue `questions` d'`App.js`).
- « Raconter » : `raconte` (`App.js`) → `Fiche` → `Souvenirs` (`demande`) ; la question devient le titre du souvenir.
- Impression : `window.print()` ; les règles `@media print` laissent passer cette page (`.view-questions`), les autres pages n'impriment que `.impression-page`.

## Roue avec les frères et sœurs sur téléphone : bug corrigé (24 décembre 2026, Roman)

- Signalé par la famille : sur téléphone, « Frères et sœurs » faisait disparaître toutes les générations après les grands-parents. Cause : le centre
  (cercle des frères et sœurs, parents, grands-parents) prenait plus que le rayon de la roue ; l'épaisseur des autres cercles devenait négative.
- Règle dans `construireRoue` (`lib/roue.js`) : le centre ne prend jamais plus de 70 % du rayon sur téléphone, 64 % ailleurs (`max`) ; au-delà, il est réduit
  d'un bloc. Après un changement de taille, vérifier qu'aucune case n'a `r1 <= r0`, pour tous les rayons de 150 à 540, avec et sans fratries.

## Hébergement européen (étude du 24 décembre 2026, rien n'est décidé)

- Aujourd'hui : Vercel (société américaine, fonctions à Washington par défaut, pas de `vercel.json` dans le dépôt) et Supabase
  (société américaine, base à Francfort). Taille réelle : base 22 Mo, images 60 Mo.
- **Candidat : alwaysdata**, offre Free (société et serveurs à Paris, 0 € à vie, usage personnel, sans carte) : 1 Go de disque, 256 Mo de
  mémoire, un quart de processeur, 3 jours de sauvegardes, adresse en `alwaysdata.net` seulement, pas de « services » permanents
  (un site Node.js reste permis). Au-dessus : 5 € HT par mois. Mesure faite avec une fausse base locale de 3 366 personnes et
  `--max-old-space-size=160` : 84 Mo au repos, 147 Mo après 3 lectures, 195 Mo au plus avec 8 lectures en même temps. Ça passe, avec peu de
  marge. Construire le site ailleurs (GitHub Actions), pas sur alwaysdata. À confirmer par un vrai essai.
- Autres : Scaleway (France), pas tout à fait gratuit (base à partir d'environ 0,10 € par mois, plus le calcul) ; Eurobase (Estonie, serveurs
  Scaleway en France), proche de Supabase mais société créée en juillet 2026 ; Nhost (Suède), mais sur les serveurs d'Amazon.
- À réécrire en cas de départ : appels `supabase-js` (pages, `/photos`, souvenirs, corrections), les 17 fonctions SQL à reprendre, les images
  (fichiers sur disque), `deposer-document`, `moissonneuse` et sa tâche de nuit. **Le connecteur Supabase de Claude ne servirait plus** :
  les ajouts de Roman et de Nils passeraient par un fichier SQL poussé sur GitHub et appliqué à la publication.
- Avantage : la publication ne dépendrait plus de Vercel, donc le dépôt pourrait repasser en privé sans bloquer Nils.
- **À régler avant le pays de l'hébergeur** : `public/data/` est lisible par tous dans le dépôt public, sans le code d'accès ; les tables
  Supabase se lisent avec la clé publique. Retirer le fichier ne suffit pas (l'historique le garde) : c'est le dépôt qu'il faut fermer.

## Aperçu des archives sur les fiches (essai demandé par Nils, 24 décembre 2026)

- **En ligne depuis le 25 décembre 2026** : douze actes de la lignée Certain (1642 à 1850), petites copies dans `public/images/actes/`
  (`images["<u>#<d>"] = { f: "/images/actes/….jpg" }`), 70 Ko en moyenne. Un acte se montre sur toutes les fiches qui le citent,.
- **Règle (Nils, 25 décembre 2026 au soir ; remplace « pas tous les actes »)** : montrer l'image de **tous** les documents quand c'est possible, sur toutes les fiches (la liste `essai` n'existe plus). Capturer l'acte **au moment où on le lit**.
- **Images affichées depuis le site des archives, sans copie** : Paris et Yvelines (`b` = l'adresse de la vue sans `/full/full/0/default.jpg`, page entière tant que `z` n'est pas mesuré), Archives nationales (`f` = l'image). Si le site refuse, l'élément s'affiche sans image. Ajoutées sans navigateur : **à regarder une fois sur le site en ligne**, puis à cadrer avec `z`. Regardé le soir même (Roman) : Yvelines refuse l'affichage (contrôle anti-robot), un dessin les remplace ; Paris est maintenant copié chez nous. `l` = la licence, « licence ouverte Etalab 2.0 » si absente.
- **Conditions** : Seine-Maritime, Finistère et Bordeaux : licence ouverte Etalab ; Paris : licence ouverte (règlement, art. 35) ; Yvelines et Archives nationales : libre et gratuit ; Côtes-d'Armor et Nord : acceptées par Nils. **Pas d'images** : archives belges (62,90 € par image sur un site, tarif 2025), Filae (abonnement), Marne (lien seulement). Pas encore vérifié : Eure-et-Loir, Loiret (Morbihan, Yonne, Haute-Saône : « Aperçu des liens », plus bas).
- **Téléphone** : la partie repliée annonce « dont 3 en image » ; l'acte agrandi est plus large que l'écran et se fait glisser (`.acte-grand`, page entière : `.acte-page`).
- Méthode dans Chrome : ouvrir la vue, attendre 10 secondes, écarter le curseur, une seule capture agrandie de la page entière suffit ; découpe, agrandissement par deux. Écran noir : page pas chargée, recommencer.
  Pas réussi : 1656 (vue 80, ne se charge pas), 1673 (trop effacé).
- Données : `public/data/apercus.json` = `{ images: { "<u>#<d>": { b: "<adresse IIIF de la vue, sans / final>", z: "x,y,l,h" } } }`.
  `u` et `d` sont ceux de l'élément d'archives ; `b` vient du manifeste (`/ark:/50278/<id>/manifest`, vue n) ; `z` cadre l'acte, en points de l'image d'origine. Zone conseillée : large et peu haute (3 pour 1).
- Vignette demandée en 640 points, grande image en 1 600, seulement au toucher ; image introuvable : l'élément s'affiche sans aperçu. Rien n'est copié chez nous.
- Conditions, page officielle lue le 25 décembre 2026 (https://www.archivesdepartementales76.net/n/reproduction-reutilisation-communicabilite/n:80) : la Seine-Maritime applique la licence gratuite Etalab 2.0, sauf usage commercial massif ; citer « Archives départementales de la Seine-Maritime, cote » et la date. On peut donc garder des copies.

- Environ 2 000 éléments d'archives ; 486 pointent vers une vue précise, soit 158 images différentes (Nord 332, Seine-Maritime 71, Bordeaux 23, Yonne 16…).
- Essai fait depuis le site : la Seine-Maritime laisse afficher directement une zone cadrée sur l'acte (0,7 seconde, sans rien stocker chez nous).
- Le champ `img` d'un élément existe déjà. Prévoir : chargement seulement quand on arrive à l'élément, clic pour agrandir, cote sous l'image.
- Pas possible : Filae (abonnement), archives belges (compte), Marne (lien seulement). Conditions de la Seine-Maritime à vérifier avant. Lire `DESIGN.md`.

## Aperçu des liens et fiche élargie (25 décembre 2026, Roman)

- `lib/liens.js` : `lienDe(u, images)` dit pour chaque lien où il mène, la sorte de document, ce qu'il faut pour l'ouvrir et l'image à montrer. Un nouveau site : ajouter une ligne à `SITES`.
  `components/ApercuLien.js` : la carte (et les dessins). Ordre des images : acte découpé (`apercus.json`, `img`), galerie, page du registre, dessin.
- Images : fonction Supabase `apercus` (une demande à la fois, avec des pauses), tâche `apercus-nuit` (5 h à 5 h 50, heure universelle, 15 liens par passage), table `apercus` (`cle`, `u`, `etat`, `erreur`), fichiers
  `documents/apercus/<cle>-p.jpg` (480 points) et `-g.jpg` (1 400). Clé = `cleLien(u)`, la même fonction des deux côtés. **Un lien ajouté dans la base a donc son aperçu le lendemain, sans rien faire.**
  À la main : `net.http_post` vers la fonction avec `{ n, site }` (voir la migration `apercus_nuit`). Copie de secours de la liste : `public/data/apercus-liens.json`.
- Sites pris : Seine-Maritime (154), Finistère, Bordeaux, Yonne, Haute-Saône, Morbihan, Paris, Commons, Wikipédia (images libres seulement ; toucher ouvre la page, qui nomme l'auteur). Côtes-d'Armor : prêt, mais leur
  serveur ne répondait pas le 25 décembre ; réessayé chaque nuit. Écartés exprès : la photo de Pierre Wibaux et une planche d'anatomie de Gautier d'Agoty.
- **Archives du Nord** : leur site refuse les demandes automatiques et l'affichage depuis un autre site (403). 30 pages capturées dans le navigateur (`public/images/apercus/`, liste `lib/apercus-nord.json`), les plus proches et les plus
  citées ; **ne pas en copier en série**, en ajouter une quand on lit l'acte. Belgique (compte), Filae et Geneanet (abonnement), Yvelines et Eure-et-Loir (contrôle anti-robot), Marne (lien seulement) : dessin.
- Droits vérifiés le 25 décembre : réutilisation gratuite par défaut (francearchives.gouv.fr/article/28204488) ; licence ouverte pour Bordeaux (délibération 2020-269) et le Finistère ; Morbihan payant seulement au-delà de
  10 000 images et pour un usage commercial. Pas de page trouvée pour l'Yonne et la Haute-Saône : règle par défaut. Toujours citer la source.
- Fiche élargie : `components/BordFiche.js` ; la largeur est dans la variable CSS `--fiche` (posée sur `.app`), gardée dans `localStorage` (`fiche-largeur`). Pendant le geste seule la variable bouge ; au lâcher, `lF` change et la roue
  se remet en place (`garder` dans `Roue.js`). Ne plus écrire 410 en dur : `var(--fiche, 410px)` ou `lF`. Mise en page large : `@container fiche`.

## Bouton retour, fenêtres et écrans (24 décembre 2026, Roman)

- `lib/retour.js` : le bouton « retour » ferme d'abord ce qui est ouvert par-dessus la page, puis revient à l'écran d'avant. Tout ce qui s'ouvre par-dessus
  (menu, recherche du téléphone, image, formulaire, impression, personnalités, récit ouvert depuis la liste) appelle `useCouche(ouverte, fermer)`. Ne jamais appeler
  `history.pushState` ou `history.back` ailleurs que dans ce fichier : passer par `noter` et `revenir`.
- Étapes écrites par `App.js` : un écran (vue, forme, départ des branches), une petite carte, une fiche, un nom touché **dans** une fiche. Toucher quelqu'un
  d'autre sur la roue remplace l'étape. `prof` = nombre de fiches par-dessus l'écran : la croix les retire toutes (`fermerFiche`), pour ne pas laisser d'étape morte.
- L'adresse contient toujours ce que l'on voit, récit compris (`#v=recits&n=titre-du-recit`) : on peut l'envoyer à quelqu'un. La page du code garde la fin de l'adresse.
- `components/Modale.js` : toutes les fenêtres (Échap, retour, clavier gardé dans la fenêtre). `dehors` : toucher à côté ferme aussi, jamais pour un formulaire.
- Souvenirs : texte et voix pas encore envoyés gardés en mémoire (`brouillons`) tant que la page reste ouverte.
- Écrans : téléphone jusqu'à 760 px ; tablette droite avec une fiche = `etroit` (barre qui défile, moins de boutons) ; téléphone couché = `couche`. Avec une fiche
  ouverte sur ordinateur, chaque page se range à sa gauche (`.has-fiche`), rien ne passe dessous.
- Branches : `Branches.js` calcule ce qui tient dans une carte (nom entier d'abord, puis dates, puis « père de… »).
- Carte : `padOf` et `cadre` partent de la place vraiment libre ; l'onglet « Carte » montre toujours toute la famille (`setMapReq({ t })`).

## Téléphone : onglets, petite fiche et photos (24 décembre 2026, Roman)

- `App.js` : `Onglets` (barre du bas), `Menu` (« Plus »), `.sous-tel` (façons de regarder l'arbre, une ligne qui défile). Toucher l'onglet déjà ouvert ramène à son début.
- `components/PetiteFiche.js` : la personne touchée et ses proches **présents sur la roue** (`surRoue`), avec leur chemin exact ; sa hauteur est donnée à la roue (`hCarte`).
  Aller d'un proche à l'autre est une étape du bouton « retour » ; la croix retire toutes les étapes.
- `lib/glisser.js` : `useGlisser` (pousser et tirer un panneau) et `useBalayer` (récit suivant ; les 28 px du bord sont laissés au téléphone). `touch-action: pan-y`
  est obligatoire sur ces panneaux : sinon Android prend le geste pour « retour ».
- `lib/retour.js` : `useCouche(ouverte, fermer, true)` = une couche qui est une page (récit ouvert depuis la liste) : si l'on part ailleurs, « retour » y revient.
- Petites photos : `app/api/visage` (avec `sharp`) coupe le visage et renvoie un carré de 96, 192 ou 384 px, gardé longtemps en mémoire. Images acceptées : notre
  espace Supabase, `/images/` et Wikimedia Commons, rien d'autre. Adresse : `vignette(photo, t)` (`lib/photos.js`). Si elle échoue, `Rond` et la roue prennent l'image entière.
- Roue : `S.medailles` (`Roue.js`) = les petites photos des cases trop petites pour leur nom et leur photo : 42 % de l'épaisseur de la case, 5 px de rayon au moins, au milieu
  (ou à un bout si le nom est écrit), sans se chevaucher. `douce(im)` = la même photo en sépia clair, mélangée à la vraie entre 9 et 15 px de rayon. Dessin à 3 points par pixel sur téléphone.
  Un lien ouvert sur une personne attend que la roue connaisse sa taille (`quandPret`).
- Vitesse : la roue n'est calculée qu'une fois la taille de l'écran connue (elle l'était deux fois) ; `/api/arbre` est demandé avant le code du site (`preload`, `app/page.js`).
- `components/Astuce.js` : une phrase d'aide, aux trois premières visites, qui s'efface au premier toucher.

## Fiche, métiers, récits : l'ordre des informations (24 décembre 2026, Roman)

- `Fiche.js` : `Fait` = un élément d'archive (`LONG` = 260 caractères avant « Lire la suite », `DEBUT` = 8 éléments montrés d'une longue liste ; la recherche ouvre toujours l'élément trouvé).
  `Proches` = les proches avec leur photo et leur nom d'usage. `aller(id)` ouvre une partie et y mène (le sommaire a été retiré le 25 décembre). La photo du haut n'est pas répétée dans les images.
- `Metiers.js` : un `Volet` (`components/Volet.js`) = une question et sa réponse, calculée d'après le choix fait en haut ; `PHRASE` = la phrase du haut selon le premier secteur.
- `Recits.js` : `une` = « Pour commencer » (téléphone) : récits marquants avec une image, du plus récent au plus ancien, jamais deux fois la même image.
- `metierEcrit` (`lib/names.js`) : le métier dans une phrase, sans majuscules au milieu.

## Fiche repliée, croix et panneaux (25 décembre 2026, Roman)

- `components/Volet.js` : une partie repliée (`icone`, `titre`, `resume` = ce qu'elle contient, `ouvert`, `onBascule`), la même pour la fiche et les métiers. Dans `Fiche.js`, `ouverts` = les parties ouvertes, remises à zéro
  à chaque personne ; `volet(id)` donne les réglages d'une partie ; `cible` (recherche) ouvre celle qui contient le passage : « À savoir » et note dans sa vie, distinctions, sinon archives.
- `histoire` (`Fiche.js`) = les paragraphes de sa vie (synthèse, sinon « À savoir » et note) ; un seul montré au départ (`vieOuverte`), coupé à six lignes (`.vie-courte`) s'il est long.
- `components/Croix.js` : la croix de tout le site (`.close`). `components/Tirable.js` : petit panneau avec poignée et croix (réglages, couleurs).
- `useGlisser` (`lib/glisser.js`) : `reste` = la hauteur qui doit rester visible quand on tire vers le bas (74 px pour la petite fiche). On ferme au-delà de 90 px, ou de la moitié du panneau s'il est petit.
- `PetiteFiche.js` : `bas` = réduite à une ligne (`.carte.reduite`). `MapView.js` sur téléphone (`tel`) : panneau en bas, `reduit` = les trois choix seulement, `plus` = déplié ; le curseur du temps (`Temps`) est dans le panneau ;
  `Bulle` = le lieu ou le trajet touché, à la place du panneau (`.a-pop`) ; `padOf` garde libre le bas de la carte.

## Demandes du 25 décembre 2026 au matin (Roman)

- `lib/retour.js` : chaque étape de l'historique a son rang (`pas`). `rang()` = celui de l'écran affiché, `revenirA(pas)` y retourne d'un coup. `venu = { ou, pas }` (`App.js`) : l'écran d'où une anecdote a été ouverte (personne, recherche,
  étoile) ; la croix et « Revenir à … » y ramènent, même après « Suivant » ou une autre fiche.
- `lib/parente.js` : `dequoi(P, id, notice)` = « sur elle », « sur son père, … », « où elle est citée ». Dans la table `notices` : `sujet` = les personnes dont l'anecdote parle vraiment, `qui` = `{ personne : texte }` quand le personnage n'est pas dans l'arbre.
  **À remplir pour toute nouvelle anecdote.** `imagesDuRecit` (`lib/recits.js`) ne montre que les `sujet`.
- `lib/silhouette.js` + `components/Silhouette.js` : `genre(p)` = femme, homme ou enfant (moins de 13 ans) ; les mêmes tracés dans le canvas et les pages.
- `Roue.js`, `versions` : prénom, NOM (`nomEnCapitales`, `lib/names.js`), dates. `seuil` = zoom où le nom **et les dates** tiennent ; `g` = le texte grandit (1,4 au plus) dans une grande case.
- **Zoom continu** (essai, `roue-zoom-continu` dans le navigateur, éteint au départ) : `lib/loupe.js` = `T` (point de la roue → écran), `inverse`, `dir` ; `autoZoom` = grossissement selon la distance au centre. Dans `Roue.js` : `continu`, `drawLoupe`,
  `vueDe(fx, fy, u)` (le point au milieu, et ce que deux doigts ajoutent), `route` (déplacement à vitesse égale), `S.elan`. Pas pour l'impression.
- `components/PagePersonnalites.js` (`#v=personnalites`) : la page des personnalités ; `lienPerso` (`lib/personnalites.js`) = la phrase du lien (`r` : [phrase, personne à ouvrir] ; sans `r`, un ancêtre commun). `voirToutes()` (`Personnalites.js`) y mène
  de partout. La fenêtre de l'étoile ne montre plus que les personnalités liées à la personne.
- Carte, lecture des années : huit secondes de 1300 à aujourd'hui, plus vite avant 1700 (`MapView.js`).

### Tests à refaire après un changement d'écran ou de navigation

Dans `scripts/tests/` (Python, Playwright, moteurs WebKit = Safari et Chromium ; envois simulés, rien n'est écrit dans la base) :
`parcours.py` (281 contrôles : un membre de la famille qui se promène), `audit.py` (boutons couverts, textes coupés, débordements, accessibilité, 9 tailles d'écran),
`hasard.py` (touchers au hasard), `glisse.py` (pousser, tirer, balayer), `pannes.py` (base, carte ou images en panne). Ils visent `http://localhost:3111`, une copie du site **sans** `middleware.js`.

## Indice de fiabilité d'une fiche (25 décembre 2026, Roman)

- Une ligne sous l'essentiel de chaque fiche (`Fiabilite` dans `components/Fiche.js`), qui s'ouvre au toucher. Calcul : `lib/fiabilite.js`, dans le navigateur ; **rien dans la base**, donc rien à remplir : l'indice monte
  quand on ajoute un élément daté dans « Archives et faits ».
- Il juge ce qui est affiché, pas ce qui manque : naissance, parents (comptent double), mariage, décès. Chacun vaut 3 (acte lu, élément `conf` 80 et plus), 2 (relevé, index, table, presse, papier de famille, calcul d'après un acte)
  ou 1 (arbre en ligne). La source est reconnue par son texte `s` et son adresse `u` (`valeurSource`) : **écrire « relevé », « index » ou « table » dans `s` quand l'acte lui-même n'a pas été lu**.
- Un acte est rattaché à la bonne étape par son année `d` et ses mots (« Baptême », « enterré »…) ; un mariage doit citer la personne ; les parents sont prouvés si leur prénom est dans le texte de l'acte.
- Niveaux : bien prouvée (85 % des points et plus), en partie prouvée (55 % et plus, ou un doute écrit dans « Incertain » : peut-être, probable, à prouver), à confirmer, douteuse (« Incertain » dit que les dates sont impossibles ou incohérentes).
  « Connue de la famille » : personnes proches sans date de décès ni document (générations 0 et 1, ou nées depuis 1925). Jusqu'aux grands-parents de Carole et d'Olivier, les parents sont « connus de la famille ».
- Le 25 décembre 2026 : 243 bien prouvées, 599 en partie, 2 570 à confirmer, 41 douteuses, 29 connues de la famille. Pas de `(?<!…)` dans les expressions : les iPhone d'avant iOS 16.4 ne les lisent pas.
