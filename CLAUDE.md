# CLAUDE.md : règles et mémoire du projet « Arbre de Carole et Olivier »

Ce fichier est lu par chaque Claude qui travaille sur le dépôt (celui de Roman comme ceux des
collaborateurs). Il sert de mémoire partagée : on le relit avant de commencer et on le met à
jour à la fin de chaque tâche.

## Règles

1. Au début de chaque discussion et avant chaque modification : `git pull` sur `main`, puis
   relire « État actuel » et le haut du « Journal » ci-dessous pour prendre en compte les
   changements faits depuis.
2. Une branche par modification, nommée `prenom/sujet` (sans accents). Jamais de push direct
   sur `main` : c'est Roman qui fusionne les pull requests (le plan Vercel gratuit ne publie
   que ses commits ; le site est à jour 1 à 2 minutes après la fusion).
3. Base de données : migration via l'outil Supabase `apply_migration` et copie du SQL dans
   `supabase/migrations/`. Prévenir avant toute migration qui touche une table existante (la
   base est celle du site en ligne). Ne rien supprimer sans accord explicite.
4. `npm run build` doit réussir avant de pousser.
5. À la fin de chaque tâche : mettre à jour ce fichier (Journal avec la date et le prénom,
   État actuel si besoin) et `README.md` si une fonction visible a changé, dans le même commit
   que le code.
6. Ne jamais écrire de clé, de mot de passe ni le code de validation des photos dans le dépôt
   ou dans un message. Ne jamais relancer `scripts/seed.py` (il recharge toute la base). Ne
   jamais modifier `archive/artefact-original.zip`.
7. Pull request en français : ce qui change et pourquoi.

## État actuel

- Site Next.js 14 + Supabase (projet « Arbre Certain van Hille », `xgtishsidyfykzddimfq`),
  hébergé sur Vercel : https://arbre-familial-indol.vercel.app
- Données : tables `persons`, `places`, `events`, `moves`, `notices`, `site_assets`,
  `corrections`, `photo_proposals`, `admin_config` ; copie de secours dans `public/data/`.
- Onglets : Roue (forme Cercle ou Arbre, apparence « ancien »), Carte, Lignées, Récits,
  Constellation. Envoi et validation des photos sur `/photos` et `/photos/valider`.
- Roue (`components/Wheel.js`) : chaque case affiche toutes ses lignes (nom complet, dates,
  fonction, conjoint), comme sur l'ancien site. La taille du texte est calculée sur la case
  (texte le long du rayon, ou le long de l'arc pour les cases larges près du centre), donc elle
  suit le zoom et rien n'est caché. Sous 2,2 px le texte est figuré par un trait ; là où les
  noms ne sont pas lisibles (moins de 10,5 px), le nom de la branche s'affiche par-dessus.
  Les lignes viennent de `wheels.json` (champ `lines` de chaque case).
- Pastilles jaunes « à savoir » : personne avec une anecdote (`anecdote`) ou un récit.

## Journal

- 2026-12-09, Nils : roue, nom complet + dates + fonction + conjoint sur toutes les cases à
  toutes les échelles (taille du texte liée à la case et non plus au zoom, texte le long de
  l'arc dans les grandes cases du centre). Création de ce fichier CLAUDE.md.
- 2026-12-09, Roman : apparence « ancien » (arbre à l'encre sur parchemin) ; roue recalculée
  (chaque enfant sous ses deux parents) ; vue globale avec noms de branches ; photos (envoi
  groupé, validation par code, import par adresse web).
- 2026-12-08, Roman : mise en ligne du site à partir de l'artefact Claude ; couleurs par
  lignée ; récits par siècle.
