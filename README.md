# Carole & Olivier : arbre des familles van Hille et Certain

Site généalogique (Next.js + Supabase, hébergé sur Vercel), refait à partir de l'artefact Claude
« Arbre de Carole van Hille et Olivier Certain ».

## Ce que contient le site
Quatre onglets : **Arbre** (Roue, Branches, Dessin, Portraits, Lignées, Constellation), **Carte**, **Métiers**, **Récits**.
- **Roue** : Carole et Olivier au centre et toutes les générations autour ; les plus proches sont écrites, les autres sont
  de fins cercles qui s'ouvrent en zoomant (réglable : 5, 4 ou les plus proches). Sur un même cercle,
  toutes les cases ont la même taille et le texte ne change jamais de taille. Bord bleu : un père ; bord rose : une mère ;
  un trait relie chaque enfant à ses parents, et la case dit « mère de Gérard ». Toucher une personne montre son fil
  complet jusqu'à Carole ou Olivier (à gauche de la roue, en haut sur téléphone, et dans la fiche) et efface le reste.
  « Voir sa roue » (ou double clic) la met au centre avec ses propres ancêtres ; le bouton retour ramène en arrière.
  Le bouton « Frères et sœurs » les affiche ou les enlève. Sur téléphone : roue entière, commandes en bas, carte courte
  au toucher. La recherche ouvre la bonne roue ; couleurs par lignée ou par branche.
- **Carte** (cadrée sur l'Europe dans tous les onglets) : lieux, berceaux des familles, trajets, lecture chronologique, voyages remarquables
  (Wibaux, Canterbury, Smyrne, Florence, campagnes de Josse Benjamin Lepoutre),
  et **Origines** : origines potentielles des ancêtres en % par région, avec l'histoire du
  peuplement de chaque région et les arrivées de peuples estimées (badge « Estimation »).
- **Portraits** : tous les visages connus, par génération, puis les ancêtres proches dont il manque une photo.
- **Lignées** : les 7 familles principales et 61 familles alliées, du plus ancien ancêtre à Carole ou Olivier.
- **Constellation** : les 165 personnes les plus proches en 3D.
- **Métiers** : parmi ceux qui travaillaient, la part de chaque secteur (terre, textile, commerce…), son évolution d'un siècle à l'autre, branche par branche, la place des femmes, la transmission de père en fils et les charges (échevin, bailli…). Filtres : côté Carole ou Olivier, hommes ou femmes, ancêtres directs. Classement dans `lib/metiers.js`.
- **Récits** : les notices d'historien, avec leur fiabilité et une image (portraits des personnages, document ou lieu) ; sur
  grand écran, un premier récit tiré au hasard est ouvert ; « Récit précédent » et « Récit suivant » suivent l'ordre du temps,
  « Lire un récit au hasard » est à part. En haut, **« Ce jour-là »** : naissances et décès à la date du jour.
- **Imprimer** : la roue de Carole et Olivier ou celle d'une personne, sur une page A4 ou A3, à imprimer, à enregistrer en PDF
  ou en image (bouton à côté de la roue, dans « Réglages » sur téléphone, et sur chaque fiche).
- **Souvenirs** : sur chaque fiche, écrire un souvenir, enregistrer sa voix ou importer un document (photo d'un papier, PDF,
  Word). Visible après validation sur `/photos/valider`.
- **Implexes** : sur la roue, la fiche d'une personne présente plusieurs fois (ancêtre commun à plusieurs
  branches, case « déjà présent(e) ») a un bouton « Voir l'autre occurrence » qui centre la roue sur son autre case.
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
Chaque fiche peut avoir une section « Archives et faits » (colonne `archives` de la table `persons`) :
fonctions, titres, faits, œuvres, documents et points à vérifier, chacun avec sa source.
Les ajouts sont tracés dans `scripts/archives/` (un fichier JSON lisible et le SQL appliqué, par date).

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

Photo de profil et galerie : la fiche montre en rond la meilleure image de la personne (photo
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

Barre de l'onglet Arbre : Roue, Branches (une branche à la fois au départ, montrée en entier : ancêtres d'un grand-parent, van Hille, Leman, Lepoutre, Certain, Rabourdin, Pennehouat, Auffret, avec les flèches ‹ › pour passer à la suivante, ou « Voir tout l'arbre » : Carole et Olivier en bas, ancêtres au-dessus ; 3, 5 ou toutes les générations) ou Dessin (arbre dessiné à l'encre sur parchemin, `components/Crown.js`). Dans « Branches », vue d'ensemble : toucher (ou cliquer) un nom de branche l'agrandit jusqu'à lire les noms ; un double toucher sur le fond zoome ; une aide le rappelle en bas de l'écran ; le cadrage tient compte du panneau des réglages ouvert. Mise en page dans `lib/treeLayout.js`, dessin dans `components/Tree.js`.
