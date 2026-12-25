# Carole & Olivier : arbre des familles van Hille et Certain

Site généalogique (Next.js + Supabase, hébergé sur Vercel), refait à partir de l'artefact Claude
« Arbre de Carole van Hille et Olivier Certain ».

## Ce que contient le site
Trois onglets : **Arbre** (Roue, Branches, Portraits, Métiers, Lignées, Constellation), **Carte**, **Anecdotes**.
Sur téléphone : les trois pages en bas de l'écran, avec « Plus » ; la recherche toujours ouverte en haut ; les photos sur la roue dès l'ouverture.
Toucher quelqu'un montre sa petite fiche, avec ses parents, son conjoint et ses enfants : un toucher sur l'un d'eux y mène. On pousse la petite
fiche vers le haut pour tout lire, on la tire vers le bas pour la réduire à une ligne, encore une fois pour la fermer ; le panneau de la carte se tire aussi. On balaie une anecdote sur le côté pour lire la suivante.

**Fiche d'une personne** : d'abord l'essentiel (qui, naissance, mariage, enfants, décès), le début de sa vie, une anecdote, « Ses ancêtres » et « Ses lieux » ;
puis des parties repliées, qui disent ce qu'elles contiennent : archives et faits, sa famille, autres anecdotes, personnalités, images, en savoir plus. À la fin, comment participer.
Pour les personnes les mieux documentées, « Sa vie » est une synthèse des documents, replacée dans son époque ; le premier paragraphe est visible, « Lire la suite » donne le reste.

**Questions à poser en famille** (« Plus » sur téléphone, page Anecdotes ou Portraits, ou directement `#v=questions`) : une trentaine de
questions auxquelles aucune archive ne répond, avec ce que l'on sait déjà. « Raconter » ouvre le formulaire de souvenir de la
personne (écrire, parler, photographier un papier) ; « Imprimer la feuille » donne une version papier avec des lignes pour écrire.

**Recherche** (en haut de chaque page) : un nom, un lieu, un métier ou n'importe quel mot (« incendie », « notaire »,
« Légion d'honneur »). Les réponses sont en trois groupes : les personnes, les anecdotes, et les passages des fiches ; toucher un
passage ouvre la fiche au bon endroit.
- **Roue** : Carole et Olivier au centre, tous leurs ancêtres autour, sur une image fixe qui se lit comme une carte : on **zoome**
  (molette, deux doigts, double toucher ou boutons + et −) et on la **déplace** en la faisant glisser ; rien n'y change de place.
  Au-dessus de chaque personne, son père (trait bleu nuit) et sa mère (trait terre cuite). Les noms sont dessinés dans leur case et grandissent
  avec le zoom ; le NOM de famille est en capitales, les dates dessous ; la photo, ou une silhouette de femme, d'homme ou d'enfant, vient ensuite. Une petite carte montre, par un cadre,
  l'endroit affiché : on peut y toucher un endroit pour y aller ; « Vous êtes ici » dit de quel côté de la famille on se trouve, et
  « Voir toute la roue » ramène au départ. Toucher une personne, ou chercher un nom, l'amène à l'écran, ouvre sa fiche et trace son
  fil jusqu'à Carole ou Olivier ; « Voir ses ancêtres » la cadre avec ses ancêtres. « Les deux / Carole / Olivier » montre toute la
  famille ou un seul côté (les cases sont alors deux fois plus larges, ou plus). Bouton « Frères et sœurs ».
  « Zoom continu », à l'essai et éteint au départ : ce qui est au milieu de l'écran est grand, le reste rapetisse vers les bords ; on se déplace sans zoomer.
  Une couleur par grand-parent, chaude côté Carole, froide côté Olivier, expliquée à gauche de la roue (sur téléphone, dans les réglages) ; ou une par nom de famille.
  Au clavier : + et -, flèches, 0 pour toute la roue, Échap pour fermer une fiche.
- **Noms** : prénom double en entier ; un deuxième prénom est ajouté quand deux personnes proches dans le temps portent le même nom.
- **Branches** : les mêmes ancêtres en cartes, une génération par colonne ; au bout de chaque ligne, un bouton dit combien
  d'ancêtres on connaît encore et y mène.
- **Carte** (cadrée sur l'Europe dans tous les onglets) : lieux (avec le lieu principal de chaque branche), trajets en flèches (toucher une flèche dit qui est né où) et grands voyages, origines par région, lecture chronologique
  (Wibaux, Canterbury, Smyrne, Florence, campagnes de Josse Benjamin Lepoutre),
  et **Origines** : origines potentielles des ancêtres en % par région, avec l'histoire du
  peuplement de chaque région et les arrivées de peuples estimées (badge « Estimation »).
- **Portraits** : tous les visages connus, par génération, puis les ancêtres proches dont il manque une photo.
- **Lignées** : les 7 familles principales et 61 familles alliées, du plus ancien ancêtre à Carole ou Olivier.
- **Constellation** : les 165 personnes les plus proches en 3D.
- **Métiers** (dans l'Arbre) : parmi ceux qui travaillaient, la part de chaque secteur (terre, textile, commerce…), son évolution d'un siècle à l'autre, branche par branche, la place des femmes, la transmission de père en fils et les charges (échevin, bailli…). Filtres : côté Carole ou Olivier, hommes ou femmes, ancêtres directs. Classement dans `lib/metiers.js`.
- **Anecdotes** : les notices d'historien, avec leur fiabilité et des images (portraits des personnages, document ancien ou lieu ; toucher un document l'ouvre en grand) ; sur
  grand écran, une première anecdote tirée au hasard est ouverte ; « Anecdote précédente » et « Anecdote suivante » suivent l'ordre du temps,
  « au hasard » est à part. En haut, **« Ce jour-là »** : naissances et décès à la date du jour.
- **Imprimer** : la roue de Carole et Olivier ou celle d'une personne, sur une page A4 ou A3, à imprimer, à enregistrer en PDF
  ou en image (bouton à côté de la roue, dans « Réglages » sur téléphone, et sur chaque fiche).
- **« i » doré** : une anecdote parle de cette personne ; un clic l'ouvre, un bouton ramène à elle.
- **Étoile jaune** (cartes et fiches, pas la roue) : une personnalité connue est liée à cette personne, par la famille, un mariage ou
  une rencontre ; une page entière, « Personnalités » dans Anecdotes, les réunit toutes, avec une image quand elle existe et une
  phrase qui dit le lien avec Carole ou Olivier.
- **Souvenirs** : sur chaque fiche, écrire un souvenir, enregistrer sa voix ou importer un document (photo d'un papier, PDF,
  Word). Visible après validation sur `/photos/valider`.
- **Widget du jour** (iPhone, iPad, dans l'app Claude) : une date de la famille et un fait insolite chaque jour. Il se crée avec
  son propre compte Claude, pas depuis le site : voir `widget-du-jour/LISEZMOI.md`.
- **Implexes** : sur la roue, la fiche d'une personne présente plusieurs fois (ancêtre commun à plusieurs
  branches) a un bouton « Voir l'autre occurrence » qui amène à son autre case.
- **Icône** : une miniature de la roue sert d'icône dans les favoris, raccourcis et sur l'écran
  d'accueil (`app/icon.png`, `app/apple-icon.png`, dessinées par `scripts/icone.py`).
- **Signalements** : chaque fiche permet de proposer une correction (table `corrections` dans Supabase).

## Où sont les données
- Supabase (projet « Arbre Certain van Hille ») : tables `persons`, `places`, `events`, `moves`,
  `notices`, `site_assets`, `corrections`, et le stockage `portraits` pour les photos.
- `public/data/` : copie des mêmes données (secours si Supabase ne répond pas) et géométrie de la roue.
- `archive/artefact-original.zip` : l'artefact d'origine complet, avec ses outils Python.
- `scripts/` : préparation des données depuis l'artefact et chargement dans Supabase.

## Photos
Tout le monde peut envoyer une photo depuis une fiche (bouton « Envoyer une photo »).
Elle reste invisible tant qu'elle n'est pas validée.

Pour valider : Supabase > Table Editor > `photo_proposals`. La colonne `path` donne le fichier,
visible dans Storage > `propositions`. Mettre `status` à `validée` : la photo est alors posée
sur la fiche automatiquement. Pour refuser : `refusée`.

La photo apparaît sur le site au plus tard 10 minutes après.

## Variables d'environnement (Vercel)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publique « publishable »)

## Archives et faits
Quand le document est affichable, son image se voit sous l'élément (`public/data/apercus.json`), sur ordinateur et sur téléphone.

Chaque fiche peut avoir une section « Archives et faits » (colonne `archives` de la table `persons`) :
fonctions, titres, faits, œuvres, documents et points à vérifier, chacun avec sa source.
Tout est dans une seule liste, du plus ancien au plus récent (champ `d`, date de tri), avec l'année à gauche ; sans date, à la fin.
En haut de la fiche, une ligne courte entre parenthèses donne le métier et les mandats (champ `job`).
Les ajouts sont tracés dans `scripts/archives/` (un fichier JSON lisible et le SQL appliqué, par date).

Chaque lien a son aperçu : la page du registre quand le site le permet, sinon un dessin qui dit ce qu'on va trouver, avec le nom du site et ce qu'il faut pour l'ouvrir. Toucher l'image l'agrandit.
Sur ordinateur, le bord gauche de la fiche se tire vers la gauche pour l'agrandir. Les images sont préparées chaque nuit (fonction Supabase `apercus`).

Chaque fiche a un indice de fiabilité (« bien prouvée », « en partie prouvée », « à confirmer », « douteuse »), calculé d'après ses sources ; le toucher montre d'où viennent
la naissance, les parents, le mariage et le décès (`lib/fiabilite.js`).

Images d'archives et indice de confiance (plan `docs/PLAN-ARCHIVES.md`) : un élément peut porter
`img` (chemin dans le compartiment public `documents`) et `conf` (0 à 100). La fiche montre alors
l'image directement et un badge « sûr » (80 et plus), « probable » (50 à 79) ou « à vérifier ».
Le lien « Un élément ne concerne pas cette personne ? » permet de le signaler, ou de le retirer avec le code de l'administrateur
(fonction `retirer_archive`, l'élément retiré reste dans la table `trouvailles`).
Dépôt automatique : action GitHub « Déposer un document » (`.github/workflows/deposer-document.yml`)
qui télécharge et réduit l'image, puis appelle la fonction Supabase `deposer-document`.
Le site n'est pas indexé par les moteurs de recherche (`robots.txt` et balise `noindex`).

## Code d'accès

Depuis le 12 décembre 2026, le site demande un code d'accès (`middleware.js`) avant toute page
et toute donnée (`/api/…`, `/data/…`). Le code est vérifié dans Supabase (fonctions
`acces_jeton` et `acces_ok`) ; seul son haché est gardé (`admin_config`, clé `acces`), jamais le
code lui-même. Une fois le bon code entré, le navigateur s'en souvient un an. Majuscules et
espaces autour du code ne comptent pas.

Changer le code (cela déconnecte tout le monde) :

```sql
update admin_config set hash = extensions.crypt(lower('<nouveau code>'), extensions.gen_salt('bf')) where key = 'acces';
```

Limite : c'est une porte d'entrée, pas un coffre. Les tables Supabase restent lisibles avec la
clé publique, et les images du compartiment `documents` avec leur adresse exacte.

Photo de profil et galerie : la fiche montre la meilleure image de la personne (photo
de famille, sinon portrait ou document ; jamais l'image d'un lieu ou d'un métier : sans photo, ses
initiales) et toutes ses images en vignettes (une image de lieu porte le nom de la ville ou du village) ; un clic
ouvre la grande image avec sa source et sa licence. Le même portrait apparaît en rond sur la roue,
dans le fil et sur la carte du téléphone (silhouette sans photo). Les images viennent de la table `images`,
remplie chaque nuit par la fonction Supabase `moissonneuse` (`supabase/functions/moissonneuse`).


## Photos : envoi et validation depuis le site

- `/photos` : envoi de plusieurs images d'un coup (photos, portraits peints, dessins). Un fichier nommé d'après la personne (« Emile Rabourdin 1831.jpg ») est rapproché de sa fiche ; sinon on la choisit dans la liste.
- `/photos/valider` : liste des photos et des souvenirs en attente, avec Valider ou Refuser. Protégée par un code (gardé hors du dépôt, haché dans la table `admin_config`).
- Fonctions SQL : `photos_en_attente(code)`, `moderer_photo(code, proposition, decision)`, `retirer_photo(code, personne)`.
- Pour changer le code : `update admin_config set hash = extensions.crypt('nouveau-code', extensions.gen_salt('bf')) where key = 'photos';`
- Une photo validée apparaît sur le site en 2 minutes au plus (cache de `/api/arbre`).

## Vue Arbre

Barre de l'onglet Arbre : Roue (`components/Roue.js`), Branches (`components/Branches.js`, « Les deux / Carole / Olivier » choisit le départ), Portraits, Lignées, Constellation.

**Retour et liens** : le bouton « retour » du téléphone ferme la fiche, le menu ou l'image, puis revient à l'écran d'avant. L'adresse de la page peut être
envoyée à quelqu'un : elle ouvre la même personne ou la même anecdote, même après la page du code.
