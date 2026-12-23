# Répartition du travail (23 décembre 2026)

But : Roman et Nils avancent en même temps sans faire deux fois la même chose.
Idée simple : **Roman = ce qu'on voit (code), Nils = ce qu'on raconte (recherches et contenu).**

## Qui touche à quoi

| | Roman : design et ergonomie | Nils : recherches et contenu |
|---|---|---|
| Fichiers | `components/`, `app/`, `lib/` (sauf `lib/originesLieux.js`), `README.md`, `docs/TECHNIQUE.md` | `scripts/archives/`, `public/data/people.json`, `lib/originesLieux.js`, `docs/PISTES.md`, `docs/SOURCES.md`, `docs/PLAN-ARCHIVES.md`, `docs/recits/` |
| Base Supabase | aucune écriture dans `persons`, `notices` ; dans `images`, seulement les portraits | `persons`, `notices`, `images` (contenu) |
| Commun | `CLAUDE.md`, `docs/JOURNAL.md`, ce fichier : chacun ajoute ses lignes, sans réécrire celles de l'autre | idem |

Exception : Gérard van Hille (« Palo ») et la validation des photos (`/photos/valider`) restent à Roman.

Règles :
1. Avant de commencer une tâche, mettre son état à « en cours (prénom, date) » ci-dessous et pousser.
2. Besoin de quelque chose chez l'autre : l'écrire dans « Demandes à l'autre », ne pas le faire soi-même.
3. Une tâche finie passe à « fait (date) ».

## Lot de Roman : design et ergonomie

Mesures du 23 décembre 2026 (roue complète, écran 1440 × 900, police de remplacement, donc à peu près) :
4 008 cases sur 20 cercles ; 12 tailles de texte, la plus grande 32 fois la plus petite ; à l'ouverture, 26 noms
seulement font 11 pixels ou plus ; à partir du 10e cercle, le texte fait 1,2 pixel (il faut zoomer environ 9 fois).
Cause : la taille du texte est calculée sur la case (`layouts` dans `components/Wheel.js`), et l'arc des cases d'un
même cercle va de 1 à plus de 100. Tant que le texte dépend de la case, aucun réglage ne donnera des noms égaux.

| N° | Tâche | Objectif chiffré | État |
|---|---|---|---|
| D1 | Roue lisible : taille fixe à l'écran (nom environ 13 px, dates 11 px), quel que soit le zoom ; si le nom ne tient pas, la case reste en couleur et le nom s'affiche au survol ou au toucher | 2 tailles au lieu de 12, aucun texte sous 11 px | fait (23 décembre) |
| D2 | Explorer une branche : toucher un ancêtre puis « Voir sa roue » le met au centre avec 4 ou 5 générations ; chemin en haut (« Carole › Gérard › … ») pour revenir | n'importe quel ancêtre atteint sans zoomer | fait (23 décembre) |
| D3 | Réglages repliés au départ sur ordinateur (le panneau cache le haut gauche de la roue), et réduits à l'essentiel | roue entièrement visible à l'ouverture | fait (23 décembre) |
| D4 | Téléphone : onglets qui débordent (« Constellation » touche le bord), taille des boutons, fiche | tout s'utilise d'une main, boutons de 44 px | fait (23 décembre) |
| D5 | Même style sur Fiche, Carte, Lignées, Métiers, Récits (titres, boutons, textes) | mêmes tailles de texte partout | fait (23 décembre) |
| D6 | Roue : cases de même taille sur chaque cercle, lien père/mère constant, bouton « Frères et sœurs », téléphone (carte courte, commandes en bas) | tous les ancêtres écrits sur les 9 écrans testés | fait (23 décembre) |
| D7 | Photos de profil : ronds sur la roue, plus de portraits affichés | 22 personnes avec portrait avant, 61 après | fait (23 décembre) |
| D8 | Portraits : tableaux, dessins, gravures et bustes, pas seulement des photos | portraits sûrs ajoutés, douteux écartés | en cours (Roman, 23 décembre) |
| D9 | Relire tout le site comme un membre de la famille qui l'ouvre pour la première fois : corriger ce qui n'est pas clair (écrans et textes de l'interface, pas le contenu des fiches) | aucun mot incompris, propositions classées | en cours (Roman, 23 décembre) |

D1 remplace le choix de Nils du 15 décembre (une taille par cercle) et le principe « rien n'est jamais caché ».
Résultat (écran 1440 × 790) : 2 tailles de texte, 122 noms écrits sur 123 à l'ouverture (28 ancêtres sur 28) ;
téléphone : 28 ancêtres sur 28, mais la roue dépasse sur les côtés (on la fait glisser). Petit portable
(1366 × 680) : 103 noms sur 123. Les 2 924 personnes de la roue sont atteignables avec la recherche ou « Voir sa roue ».

## Lot de Nils : recherches et contenu

| N° | Tâche | Résultat attendu | État |
|---|---|---|---|
| N1 | Angélique Dodet : corriger la phrase sur Carbonel, envoyer les courriels (hôpital du Rouvray, AD76), puis points 1 à 3 de « Que chercher de nouveau » (`docs/PISTES.md`) | courriels partis, 3 recherches faites ou closes | 3 recherches faites (23 décembre) ; restent les courriels à envoyer |
| N2 | Noël : interroger les anciens (qui est sur les photos, surnoms, métiers, dates), photographier albums et papiers | notes et photos rapportées | à faire, 24-25 décembre |
| N3 | Album Certain (16 photos) : vérifier les légendes (photo 2 surtout), envoyer sur `/photos` | 16 photos proposées ; Roman valide | à faire |
| N4 | Céleste Hortense Vimont (`fv_vimont1833`), seule personne de la génération 4 sans parents : finir la lettre B des mariages de Dreux 1863-1872, puis 1853-1862 ; sinon son décès (Dreux, 1916). Méthode dans `docs/PISTES.md` | ses parents trouvés, fiches créées | à faire (repris de Roman) |
| N5 | Génération 5 sans parents : d'abord Nathalie Vercamer (1810-1878) et Jean François Agache (1798-1858), puis Grivot, Dufour, Fery, Jacquot, Pinsivy, Le Coedic, Saladin, Hervault, puis les parents Auffret, Guédès, Cévaër, Guillamot | 14 personnes à traiter | à faire (repris de Roman) |
| N6 | Lire les actes des générations 3 et 4 : 12 et 20 ancêtres sans « Archives et faits » | naissance, mariage, décès avec lien direct | à faire |

## Demandes à l'autre

Format : date, de qui, pour qui, quoi.

- 23 décembre 2026, Roman pour Nils : photos de famille des plus proches (parents, grands-parents, arrière-grands-parents),
  surtout l'album Certain (N3) : ce sont les ronds vides les plus visibles au centre de la roue.
- 23 décembre 2026, Roman pour Nils : indices lus sur des arbres Geneanet pendant la recherche de photos, à vérifier dans
  les actes avant de les mettre dans la base :
  - Guillaume Marie Pennehouat (`pen_guill`) mort en 1924, Léonie Féry (`fery_l`) morte en 1942 ; Michel Fery
    (`fv_fery1805`) né le 21 septembre 1805, gendarme à cheval puis garde et cafetier, fils de Pierre (mort en 1837) et de
    Jeanne Claude Jacquot (née en 1773) ; acte de naissance de Mathurine Pinsivy en image (arbre « clarinette19 », N5) ;
  - Louis Benoît van Renynghe (`renynghe_lbj`), Poperinge 1778-1833, fils de Philippe Benoît (1745-1804) et de Marie
    Josèphe Vandewalle (1740-1812) ; Marie-Madeleine du Flocq 1768-1824 (arbre « lvanrenynghe ») ;
  - Marguerite Trentesaux (`trentesaux_m`) morte à Steenwerck le 19 janvier 1950 (la base dit 1952) ; Auguste Joseph
    Destombes (`fv_destombes1790`) mort en 1853 ; plusieurs actes en image (arbre « mezaju ») ;
  - Virginie Louise van Woumen (`woumen_vl`) 1799-1858 (arbre « philippeoryx »).
