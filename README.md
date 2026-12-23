# Carole & Olivier : arbre des familles van Hille et Certain

Site généalogique (Next.js + Supabase, hébergé sur Vercel), refait à partir de l'artefact Claude
« Arbre de Carole van Hille et Olivier Certain ».

## Ce que contient le site
Quatre onglets : **Arbre** (Roue, Branches, Dessin, Portraits, Lignées, Constellation), **Carte**, **Métiers**, **Récits**.
- **Roue** : Carole et Olivier au centre, leurs ancêtres autour. Au-dessus de chaque personne, ses deux parents (bord bleu : le
  père, bord rose : la mère), avec l'étiquette « parents de Gérard ». Les générations les plus proches sont écrites ; toutes les
  autres forment la bordure en couleur. **Zoomer sur quelqu'un** (molette, deux doigts ou double toucher) le fait passer au
  centre, avec ses ancêtres tout autour : la roue reste entière et les noms sont toujours écrits. Dézoomer redescend d'une
  génération. « Vous êtes ici » montre le chemin depuis Carole ou Olivier et un repère de toute la famille. Toucher une
  personne ouvre sa fiche ; toucher la bordure ou chercher un nom ouvre la bonne roue. Bouton « Frères et sœurs ».
- **Branches** : les mêmes ancêtres en cartes, une génération par colonne ; au bout de chaque ligne, un bouton dit combien
  d'ancêtres on connaît encore et y mène.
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
  branches) a un bouton « Voir l'autre occurrence » qui ouvre la roue où se trouve son autre case.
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

Barre de l'onglet Arbre : Roue (`components/Roue.js`), Branches (`components/Branches.js`, même point de départ que la roue), Dessin (arbre à l'encre sur parchemin, `components/Crown.js`, 3, 5 ou toutes les générations), Portraits, Lignées, Constellation.
