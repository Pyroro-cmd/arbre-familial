# Répartition du travail (23 décembre 2026)

But : Roman et Nils avancent en même temps sans faire deux fois la même chose.
Idée simple : **Roman surtout ce qu'on voit, Nils surtout ce qu'on raconte (recherches et contenu).**

**Depuis le 23 décembre 2026 (Roman) : Nils peut modifier lui-même tout le code et publier, sans demander ni attendre de confirmation.**
Le tableau dit qui s'occupe de quoi d'habitude ; ce n'est plus une interdiction.

## Qui touche à quoi

| | Roman : design et ergonomie | Nils : recherches et contenu |
|---|---|---|
| Fichiers | `components/`, `app/`, `lib/` (sauf `lib/originesLieux.js`), `README.md`, `docs/TECHNIQUE.md` | `scripts/archives/`, `public/data/people.json`, `lib/originesLieux.js`, `docs/PISTES.md`, `docs/SOURCES.md`, `docs/PLAN-ARCHIVES.md`, `docs/recits/` |
| Base Supabase | aucune écriture dans `persons`, `notices` ; dans `images`, seulement les portraits | `persons`, `notices`, `images` (contenu) |
| Commun | `CLAUDE.md`, `docs/JOURNAL.md`, ce fichier : chacun ajoute ses lignes, sans réécrire celles de l'autre | idem |

Exception : Gérard van Hille (« Palo ») et la validation des photos (`/photos/valider`) restent à Roman.

Règles :
1. Avant de commencer une tâche, mettre son état à « en cours (prénom, date) » ci-dessous et pousser.
2. Besoin de quelque chose chez l'autre : le faire soi-même, ou l'écrire dans « Demandes à l'autre » si on préfère. Avant de toucher à
   un fichier du domaine de l'autre, regarder si une tâche « en cours » le concerne ; si oui, attendre qu'elle soit poussée.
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
| D8 | Portraits : tableaux, dessins, gravures et bustes, pas seulement des photos | 63 personnes avec portrait (61 avant) ; tableaux, dessins et bustes acceptés | fait (23 décembre) |
| D9 | Relire tout le site comme un membre de la famille qui l'ouvre pour la première fois : corriger ce qui n'est pas clair (écrans et textes de l'interface, pas le contenu des fiches) | une trentaine de textes et d'écrans clarifiés, propositions P1 à P8 | fait (23 décembre) |
| D10 | La roue s'ouvre complète, avec toutes les générations | 20 générations visibles à l'ouverture | fait (23 décembre) |
| D11 | Zoom et branches clairs : zoomer remonte une branche, noms toujours écrits, « parents de … », « Vous êtes ici », branches en cartes | 3 017 personnes sur 3 017 avec leur nom écrit | fait (23 décembre) |
| D12 | Fiche en ordre chronologique et ligne « métier / mandat » en haut (demande de Nils, voir plus bas) | une seule liste, triée sur `d` | fait (23 décembre) |
| D13 | Roue comme une carte fixe : vrai zoom et déplacement, petite carte avec le cadre de la vue, parents exactement au-dessus de l'enfant (retour de Roman : la version D11 « on ne sait jamais où on est ») | 3 106 personnes sur 3 106 avec leur nom écrit | fait (23 décembre) |
| D14 | Branches lointaines plus grandes, choix « Les deux / Carole / Olivier », prénoms entiers, noms stables, dessin retiré, menu sur téléphone | cases 1,5 à 2 fois plus grandes, 4 fois ou plus avec un seul côté ; 3 125 personnes avec leur nom | fait (23 décembre) |
| D15 | Widget du jour pour iPhone et iPad : une date de la famille et un fait insolite par jour (`widget-du-jour/`) | 304 dates, 77 faits ; toutes les tailles contrôlées | fait chez Roman (23 décembre) |
| D16 | 34 lieux absents de la carte ; 12 ancêtres de la génération 6 laissés sans acte par Nils (Brantôme, Lanrivain, Kerien, Villenavotte, Maurecourt) | lieux ajoutés à `places` ; un acte ou un essai noté pour chacun | fait en partie (24 décembre 2026) : 33 lieux et Villenavotte faits ; Brantôme, Lanrivain, Kerien et Maurecourt pas lus, raisons dans `docs/PISTES.md` |
| D17 | Nouveau style du site (couleurs, polices, boîtes) et photos sur la roue ; menu du téléphone et carte plus simples | 30 pages testées, sans erreur ni débordement | fait (24 décembre) ; à relire par Roman et Nils |
| D18 | « i » doré sur les personnes qui ont un récit : on touche, on lit | roue, petite carte, fiche, branches, portraits, lignées | fait (24 décembre) |
| D19 | Palette de Roman (bleu nuit, vert d'eau, jaune, orange, terre cuite) et ergonomie de l'arbre | `app/globals.css`, `lib/colors.js`, `lib/lineages.js`, `components/App.js`, `Roue.js` | fait (24 décembre) |
| D20 | Design plus vivant, moins « poussiéreux » (principes de awesome-design-md : police, formes, blocs de couleur, panneaux posés sur la roue) | `app/globals.css`, `app/layout.js`, `lib/colors.js`, `components/Roue.js`, `App.js`, `Fiche.js`, `Recits.js`, `DESIGN.md` | fait (24 décembre) |
| D21 | Widget du jour redessiné comme le site (`widget-du-jour/`) | page blanche, roue en couleurs, panneau bleu nuit ; toutes les tailles contrôlées | fait chez Roman (24 décembre) ; à mettre à jour chez Nils |
| D22 | Recherche dans tout le site : personnes, récits, archives et faits, notes (un mot comme « incendie » ou « notaire » doit donner des réponses) | « incendie » : 0 réponse avant, 5 maintenant ; « notaire » : 3 avant, 16 maintenant | fait (24 décembre) |
| D23 | Page « Questions à poser en famille » : ce qui manque sur les proches, à lire sur le téléphone ou à imprimer pour Noël | 32 questions, version papier avec des lignes pour écrire | fait (24 décembre) ; sert aussi à N2 |
| D24 | Revue complète du site : bouton retour, tablette, petit téléphone, téléphone couché, fenêtres, pannes | `lib/retour.js`, `Modale.js`, tests dans `scripts/tests/` | fait (Roman, 24 décembre) |
| D25 | Téléphone plus direct : pages en bas, petite fiche avec les proches, photos dès l'ouverture, gestes | un toucher au lieu de deux ou trois ; 216 contrôles dans chaque moteur | fait (Roman, 24 décembre) ; à relire sur le site |
| D26 | Hiérarchie et clarté : parcours d'un visiteur, page par page (fiche, récits, métiers, portraits, envoi de photos, première visite) | l'essentiel sur le premier écran ; page des métiers quatre fois plus courte | fait (Roman, 24 décembre) ; à relire sur le site |
| D27 | Fiches plus lisibles, « anecdote » au lieu de « récit », Métiers dans l'Arbre, panneaux à glisser, mêmes croix (`Fiche.js`, `PetiteFiche.js`, `App.js`, `MapView.js`, `globals.css`) | rien de perdu, moins de choses à la fois | fait (Roman, 25 décembre) ; à relire sur le site |
| D28 | Indice de fiabilité sur chaque fiche | quatre niveaux, un mot, le détail au toucher ; calculé sans rien changer dans la base | fait (Roman, 25 décembre) |

D1 remplace le choix de Nils du 15 décembre (une taille par cercle) et le principe « rien n'est jamais caché ».
Résultat (écran 1440 × 790) : 2 tailles de texte, 122 noms écrits sur 123 à l'ouverture (28 ancêtres sur 28) ;
téléphone : 28 ancêtres sur 28, mais la roue dépasse sur les côtés (on la fait glisser). Petit portable
(1366 × 680) : 103 noms sur 123. Les 2 924 personnes de la roue sont atteignables avec la recherche ou « Voir sa roue ».

### Propositions d'amélioration (23 décembre 2026) : choix de Roman

En plus (demande de Roman) : la roue s'ouvre **complète**, avec toutes les générations (D10, fait le 23 décembre).

| N° | Proposition | Pourquoi | Choix et état |
|---|---|---|---|
| P1 | « Où suis-je ? » : on choisit son nom une fois, et la parenté s'écrit pour soi (« l'arrière-grand-père de ta mère ») | tout est écrit par rapport à Carole et Olivier, pas à la personne qui regarde | non |
| P2 | Page d'accueil : trois entrées (voir l'arbre, lire une histoire, ajouter une photo) et une photo du jour | un visiteur arrive sur la roue sans savoir par où commencer | non |
| P3 | Mur des portraits : tous les visages connus, par génération | 63 portraits, dispersés dans les fiches | oui, fait (Roman, 23 décembre) |
| P4 | « Ce jour-là » : naissances, mariages et décès d'ancêtres à la date du jour | une raison de revenir sur le site | oui, fait (Roman, 23 décembre) |
| P5 | Récits illustrés (portrait, lieu ou document en haut) et bouton « Récit suivant » qui suit l'ordre, avec « Au hasard » à part | 101 textes sans image ; « suivant » tire aujourd'hui au sort (choix de Nils du 15 décembre) | oui, fait (Roman, 23 décembre) |
| P6 | Imprimer ou enregistrer en PDF la roue d'une personne | à offrir ou à afficher à Noël | oui, fait (Roman, 23 décembre) |
| P7 | Souvenirs : écrire un souvenir, enregistrer sa voix ou importer un document sur une fiche | garder la parole des anciens | oui, avec l'import de documents, fait (Roman, 23 décembre) |
| P8 | Réunir Lignées et Constellation dans l'onglet Arbre (4 onglets au lieu de 6) | onglets serrés sur téléphone, Constellation dit la même chose que la roue | oui, fait (Roman, 23 décembre) |

## Lot de Nils : recherches et contenu

| N° | Tâche | Résultat attendu | État |
|---|---|---|---|
| N1 | Angélique Dodet : corriger la phrase sur Carbonel, envoyer les courriels (hôpital du Rouvray, AD76), puis points 1 à 3 de « Que chercher de nouveau » (`docs/PISTES.md`) | courriels partis, 3 recherches faites ou closes | fait (23 décembre) pour les recherches ; restent les deux courriels, à envoyer par Nils |
| N2 | Noël (feuille prête : page « Questions », `#v=questions`) : interroger les anciens (qui est sur les photos, surnoms, métiers, dates), photographier albums et papiers | notes et photos rapportées | à faire, 24-25 décembre |
| N3 | Album Certain (16 photos) : vérifier les légendes (photo 2 surtout), envoyer sur `/photos` | 16 photos proposées ; Roman valide | accord de Roman (24 décembre) ; envoi à faire par Nils |
| N4 | Céleste Hortense Vimont (`fv_vimont1833`), seule personne de la génération 4 sans parents : finir la lettre B des mariages de Dreux 1863-1872, puis 1853-1862 ; sinon son décès (Dreux, 1916). Méthode dans `docs/PISTES.md` | ses parents trouvés, fiches créées | fait (23 décembre) : parents, grands-parents et quatre arrière-grands-parents, 17 fiches |
| N5 | Génération 5 sans parents : d'abord Nathalie Vercamer (1810-1878) et Jean François Agache (1798-1858), puis Grivot, Dufour, Fery, Jacquot, Pinsivy, Le Coedic, Saladin, Hervault, puis les parents Auffret, Guédès, Cévaër, Guillamot | 14 personnes à traiter | fait (23 décembre) : les 14 personnes ont leurs parents (Marie Rose Le Coedic confirmée par un index) |
| N7 | Fiches en une seule liste chronologique, ligne métier / mandat en haut : **toutes les fiches (près de 3 000)**. Dates `d` déjà posées sur les « Archives et faits » ; restent les métiers cachés dans les notes à remettre dans `job`, dans l'ordre | toutes les fiches relues | plus tard (demande de Nils) |
| N6 | Lire les actes des générations 3 et 4 : 12 et 20 ancêtres sans « Archives et faits » | naissance, mariage, décès avec lien direct | fait (23 décembre) : 21 sur 21 ont leurs « Archives et faits », tous par des actes lus ; compléments en Belgique dans `docs/PISTES.md` |
| N8 | Poser le widget du jour sur son téléphone : demander à son Claude de suivre `widget-du-jour/LISEZMOI.md` | widget posé, grand carré | fait (23 décembre) : widget créé, à poser sur le téléphone |
| N9 | Appliquer le lot du Hainaut ; liens avec des personnalités connues (Rousseau et autres), portraits et histoires | lot en ligne, liens vérifiés ou écartés, récits et portraits ajoutés | fait (24 décembre) ; suites dans `docs/PISTES.md` |
| N10 | Images des personnalités liées (liste `lib/personnalites.js`) et des personnes marquantes de l'arbre sans portrait | images libres trouvées, vérifiées, créditées ; ce qui est introuvable noté | fait (24 décembre) ; ce qui manque est dans `docs/PISTES.md` |
| N11 | Contenu : métiers cachés dans les notes (suite de N7), mention « incertain » sur les dates impossibles, images des bibliothèques de Roubaix | métiers remis dans `job` ; doutes écrits sur les fiches | fait (Roman, 24 décembre) |
| N12 | Famille Certain, suite des actes : Louis Certain d'Étainhus, baptême de Guillaume, les deux François | parenté de Louis établie ou écartée ; actes manquants trouvés | fait (Roman, 25 décembre) ; tables du Havre après 1668 pas lues (Gimay, Morin) |
| N13 | Famille Certain, XIXe et XXe siècles : recensements par nom (FranceArchives, Paris 1926-1936), brevets et marques, prisonniers de 1914-1918. Les registres de Bléville sont suivis dans une autre discussion de Nils | foyers et adresses trouvés, ou recherche close | fait : Le Havre 1841-1861, Paris 1926-1936, Cormeilles 1911, brevets (Nils, 26 décembre) ; restent les prisonniers de 1914-1918 |
| N14 | Recensements par nom (FranceArchives) hors Certain : Besnard, Vimont, Dodet, Cuginaud, Grivot, Fery, Pennehouat, Lepoutre, van Hille en France ; puis BelgicaPress (van Hille) et brevets de l'INPI (Wibaux, Lepoutre, Rabourdin) | foyers trouvés ou recherche close | en cours (Nils, 26 décembre) : Lepoutre, Fery, Besnard, INPI et Dodet faits ; restent Cuginaud (site coupé jusqu'au 27), Pennehouat, BelgicaPress |

## Recherches en deux moitiés (proposé par Nils le 26 décembre 2026, réponse de Roman attendue)

Découpé par grands ensembles d'archives, pour ne jamais lire le même registre à deux. « À prolonger » = ancêtres jusqu'à la
8e génération à qui il manque au moins un parent. Des ancêtres sont communs à plusieurs branches : les totaux ne s'ajoutent pas.

| Moitié | Branche (arrière-grand-parent de Carole ou d'Olivier) | Où chercher | Ancêtres | Avec un lien vers une source | À prolonger |
|---|---|---|---|---|---|
| **Roman** | William van Hille (Dixmude, Poperinge) | Westhoek verbeeldt, journaux flamands, AGATHA | 84 | 70 | 14 |
| **Roman** | Émilie Jollivet (Conflans, Andrésy) | Yvelines, Val-d'Oise | 290 | 14 | 17 |
| **Roman** | Henri Rabourdin (Orléans, Chécy, Beauce) | Loiret, Eure-et-Loir, Essonne | 83 | 19 | 12 |
| **Roman** | Eugénie Besnard (Dreux, Villemeux, Broué) | Eure-et-Loir | 131 | 19 | 13 |
| **Roman** | Gabriel Auffret (Saint-Ségal) | Finistère | 27 | 27 | 14 |
| **Roman** | Marie Angèle Boncors (Rostrenen) | Côtes-d'Armor, Morbihan, Vosges | 33 | 31 | 17 |
| **Nils** | Joseph Henri Certain, Dodet compris (Le Havre, Nailly) | Seine-Maritime, Yonne, Filae | 119 | 99 | 6 |
| **Nils** | Piat, Leman, Trentesaux, Lepoutre (Tourcoing, Roubaix) | Nord, Bn-R, Hainaut par AGATHA | 461, 788, 399, 866 | 50, 71, 119, 26 | 22 |
| **Nils** | Émilie Bouchard (Beaune, Bordeaux, Brantôme) | Côte-d'Or, Gironde, Dordogne | 165 | 34 | 11 |
| **Nils** | Guillaume Pennehouat et Léonie Féry (Lanrivain, Athesans) | Côtes-d'Armor, Haute-Saône | 108, 25 | 11, 25 | 22 |

Règles communes :
- Une trouvaille sur une branche de l'autre : ne pas la mettre dans la base, l'écrire dans `docs/RECAP.md`.
- Relire la fiche dans la base juste avant d'y écrire. Recopier avec `scripts/sync/fiches.py` (mode d'emploi en haut du fichier ;
  conflit sur `people.json` : ne jamais le régler à la main).
- Publier après chaque lot, plusieurs fois par jour ; le soir, un récapitulatif dans `docs/RECAP.md`.

## Demandes à l'autre

Format : date, de qui, pour qui, quoi.

- **23 décembre 2026, Roman pour Nils : tu peux modifier le code toi-même et publier, sans me demander.**
- **(Fait le 23 décembre 2026)** **23 décembre 2026, Nils pour Roman : fiche individuelle, nouvelle présentation demandée par Nils, pour toutes les fiches (près de 3 000), pas urgent** (`components/Fiche.js`) :
  1. enlever les titres « Fonctions et mandats », « Titres et distinctions », « Faits », « Œuvres », « Documents et archives »,
     « À vérifier » : une seule liste, **du plus ancien en haut au plus récent en bas** ;
  2. tout en haut de la fiche, une seule ligne très courte « Métier / mandat », entre parenthèses, dans l'ordre des dates, par
     exemple « (cordonnier, vendeur de poissons, maire d'Orléans) » : c'est le champ `job`, déjà raccourci et mis en ordre.
  Les données sont prêtes : chaque élément de `archives` a maintenant un champ `d` (`AAAA`, `AAAA-MM` ou `AAAA-MM-JJ`), donc un tri
  sur le texte de `d` suffit ; `d` vide ou absent = sans date, à mettre en bas. Attention : trier une copie seulement à
  l'affichage, car « Retirer » se sert de la position dans `arc`. Garder une petite mention « à vérifier » sur les éléments
  `k = verifier`. Tout nouvel élément (moissonneuse comprise) devrait recevoir un `d`.
- 23 décembre 2026, Nils pour Roman (information) : métiers en capitales corrigés, et « Fermière » mis pour Marie-Angélique Delputte.
- 23 décembre 2026, Roman pour Nils : nouveau, bouton « Ajouter un souvenir ou un document » sur chaque fiche (écrire, enregistrer
  une voix, importer un papier). À utiliser le 24 et le 25 décembre avec les anciens (N2) ; tout attend une validation sur
  `/photos/valider` (même code que les photos).
- 23 décembre 2026, Roman pour Nils (information) : les images des récits sont choisies toutes seules d'après leurs `ids` et les lieux
  nommés dans le texte (`imagesDuRecit`, `lib/recits.js`). Pour illustrer un récit sans image : relier ses personnages (`ids`).
- 23 décembre 2026, Nils pour Roman (information) : deux lignes changées dans `lib/recits.js` (titre d'un récit remplacé), rien d'autre dans le code.
- 23 décembre 2026, Roman pour Nils : photos de famille des plus proches (parents, grands-parents, arrière-grands-parents),
  surtout l'album Certain (N3) : ce sont les ronds vides les plus visibles au centre de la roue.
- 23 décembre 2026, Roman pour Nils : indices lus sur des arbres Geneanet pendant la recherche de photos, à vérifier dans
  les actes avant de les mettre dans la base :
  - Guillaume Marie Pennehouat (`pen_guill`) mort en 1924, Léonie Féry (`fery_l`) morte en 1942 ; Michel Fery
    (`fv_fery1805`) né le 21 septembre 1805, gendarme à cheval puis garde et cafetier, fils de Pierre (mort en 1837) et de
    Jeanne Claude Jacquot (née en 1773) ; acte de naissance de Mathurine Pinsivy en image (arbre « clarinette19 », N5) ;
  - Louis Benoît van Renynghe (`renynghe_lbj`), Poperinge 1778-1833, fils de Philippe Benoît (1745-1804) et de Marie
    Josèphe Vandewalle (1740-1812) ; Marie-Madeleine du Flocq 1768-1824 (arbre « lvanrenynghe ») ;
  - Marguerite Trentesaux (`trentesaux_m`) morte à Steenwerck le 19 janvier 1950 (**fait le 23 décembre : confirmé par la note en marge de sa naissance**) ; Auguste Joseph
    Destombes (`fv_destombes1790`) mort en 1853 ; plusieurs actes en image (arbre « mezaju ») ;
  - Virginie Louise van Woumen (`woumen_vl`) 1799-1858 (arbre « philippeoryx »).
- 23 décembre 2026, Roman pour Nils : textes de contenu à reprendre, vus pendant la relecture :
  - `carole`, « À savoir » : « 2 025 ancêtres distincts sur 20 générations » ; le site en compte maintenant 2 031, sur 23
    générations au plus. Mieux vaut ne pas écrire de total dans un texte : il change à chaque ajout ;
  - Marie-Angélique Delputte : dans l'onglet Métiers, son activité est une phrase coupée (« La fermière de Flandre de la
    correspondance publiée en… ») ; remplir son métier (« Fermière ») suffit ;
  - métiers avec des mots en capitales : `fv_dewaignon1400`, `fv_ducastel1540`, `jacques_fabien` ;
  - Achille Joseph Wibaux (`wibb_sib1`) : mort à Roubaix le 8 décembre 1904, rue de Cassel, d'après l'arbre Geneanet
    « pierredumont » (acte à vérifier) ;
  - prénom d'usage : le site écrit le premier prénom ; Émile Rabourdin est corrigé (`USUEL` dans `lib/names.js`). Demander
    à Noël qui était appelé par un autre prénom, et le noter ici.
