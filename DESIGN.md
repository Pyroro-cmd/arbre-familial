---
nom: Arbre de Carole et Olivier
couleurs:
  bleu-nuit: "#2E4552"
  vert-eau: "#4F9B8F"
  jaune: "#E3C577"
  orange: "#E8A66C"
  terre-cuite: "#D87659"
  encre: "#1B2A32"
  texte-secondaire: "#566872"
  lien: "#2A756B"
  mere: "#C0512F"
  fond: "#FFFFFF"
  fond-doux: "#F2F6F7"
  bouton-doux: "#E9EFF1"
police: Figtree (400, 600, 700, 800)
tailles: [11, 13, 14, 15, 17, 20, 24, 30]
rayons: { image-et-champ: 10-18, panneau-et-bloc: 20, bouton: 999 }
ombre: une seule, --pose
---

# DESIGN.md : l'apparence du site

À lire avant de changer une couleur, une taille ou la place d'un bouton. Version du 24 décembre 2026, deuxième du jour : la première
(titres à empattements, angles droits, filets noirs) faisait « poussiéreux » (Roman). Format et principes tirés de
https://github.com/VoltAgent/awesome-design-md (licence MIT ; fiches lues : Airbnb, Miro, Figma, Notion). On a pris leurs principes, pas
leur apparence : les couleurs sont celles de Roman.

## L'idée

**Le cadre est blanc et calme, la couleur vient de la famille.** Bandeau, menus et boutons sont blancs, gris clair ou bleu nuit. Les
couleurs vives sont réservées aux personnes (roue, branches, fiche) et à quelques blocs pleins qui racontent quelque chose.

## Couleurs

| Nom | Couleur | Rôle |
|---|---|---|
| bleu nuit | `#2E4552` | choix en cours, bouton principal, centre de la roue, bloc « anecdote », **père** |
| vert d'eau | `#4F9B8F` | interrupteur allumé, barres des métiers, curseur du temps, contour au clavier |
| jaune | `#E3C577` | « Ce jour-là », lettre du « i », trait sous l'onglet ouvert |
| orange | `#E8A66C` | branche Leman |
| terre cuite | `#D87659` | branche Lepoutre |

Tirées de cette palette : texte `#1B2A32`, texte secondaire `#566872`, liens `#2A756B`, **mère** `#C0512F`, fonds `#F2F6F7` et `#E9EFF1`.

**Une couleur par grand-parent**, la même partout. Côté Carole : chaudes. Côté Olivier : froides.

- Carole : van Hille `#E3C577` (André et Noël), Leman `#E8A66C`, Lepoutre `#D87659`.
- Olivier : Certain `#7FAAC0`, Rabourdin `#4F9B8F`, Pennehouat `#98D3C5`, Auffret `#BCD088`.

Au choix de chacun : une couleur par nom de famille. Ne pas griser ces couleurs : c'est ce qui les rendait ternes.

## Texte

Une seule police, **Figtree**. La hiérarchie vient de la taille et de la graisse : titres en 700 ou 800, un peu serrés ; boutons en 600 ;
texte en 400. Tailles : 13, 14, 15, 17, 20, 24, 30 px (11 pour les légendes d'images). Ne pas en ajouter.

## Formes et profondeur

- Boutons, choix, recherche : entièrement arrondis. Images et cases : 10 à 18 px. Panneaux et blocs de couleur : 20 px.
- **Une seule ombre** (`--pose`), et seulement pour ce qui est posé sur la roue, la carte ou la page : panneau, menu, bouton de zoom.
- Pas de filet noir pour séparer : de l'espace, ou un bloc de couleur pleine. Un trait gris très clair suffit entre deux lignes d'une liste.

## Place des choses, sur ordinateur

- **Bandeau blanc** : nom et icône, les trois onglets (Arbre, Carte, Anecdotes), la recherche au centre, « Envoyer des photos » à droite.
- **Au-dessus de la roue, on choisit** : la façon de regarder à gauche ; les deux, Carole ou Olivier, frères et sœurs, photos à droite.
- **Le panneau de gauche aide à comprendre** : où l'on est, le lien de parenté, le sens des couleurs.
- **La roue occupe toute la page**, les panneaux sont posés dessus. Zoom, « Voir toute la roue » et impression en bas à droite.
- Clavier : `+`, `-`, flèches, `0` pour toute la roue, `Échap` pour fermer une fiche.

## Place des choses, sur téléphone (Roman, 24 décembre 2026 : « trop d'actions »)

- **Une page = un toucher.** Les trois pages (Arbre, Carte, Anecdotes) et « Plus » sont en bas, à portée de pouce ; l'onglet ouvert a son icône sur fond jaune. Jamais de menu à ouvrir pour changer de page.
- **La recherche est toujours ouverte**, en haut. Les façons de regarder l'arbre, métiers compris, sont sur une ligne juste dessous.
- **Les photos se voient sans rien toucher** : petits ronds sur la roue dès l'ouverture (voir « Pièces »), dans la recherche, sur la petite fiche et ses proches.
- **La petite fiche** monte du bas : photo, nom, lien, puis « Sa fiche » en bleu nuit, l'anecdote et l'étoile, puis ses proches en ronds (bord bleu nuit : père ; terre cuite : mère).
- **Tout panneau se tire vers le bas** (Roman, 25 décembre 2026) pour laisser voir la roue ou la carte, et porte une petite poignée grise. La petite fiche se réduit à une ligne (visage, nom,
  lien), puis se ferme si on tire encore ; la fiche entière redevient la petite fiche ; le panneau de la carte, en bas de l'écran, ne garde que ses trois choix ; un lieu touché, les réglages et les couleurs se ferment.
- **Les gestes en plus, jamais seuls** : pousser, tirer et balayer ont toujours un bouton qui fait la même chose (toucher la poignée réduit ou rend le panneau).
- Les panneaux arrivent en 0,2 à 0,3 seconde, sans rebond ; rien ne bouge si le téléphone demande moins d'animations.

## Pièces

- **Case de la roue** : coins arrondis, vrai vide entre voisines ; petite prise bleu nuit (père) ou terre cuite (mère) là où arrive le trait.
- **Le nom dans une case** (roue et branches ; Roman, 25 décembre 2026) : le prénom, le NOM DE FAMILLE en capitales, les dates juste dessous. Jamais « père de », « mère de » : les traits et leurs couleurs le disent.
  Les dates passent avant la silhouette quand la place manque ; dans une grande case, le texte grandit jusqu'à 1,4 fois.
- **Sans photo** (Roman, 25 décembre 2026) : une silhouette du même dessin partout, femme, homme, ou enfant pour une personne décédée avant ses 13 ans (`lib/silhouette.js`).
- **La croix ramène d'où l'on vient** (Roman, 25 décembre 2026) : une anecdote ouverte depuis la roue se ferme sur la roue, avec la même personne ; ouverte depuis la liste, elle se ferme sur la liste.
- **De qui parle une anecdote** (Roman, 25 décembre 2026) : toujours dit, « sur elle » ou « sur son grand-père, Guillaume Pennehouat » ; ses images montrent seulement les personnes dont elle parle.
- **« Décès », « décédé »**, jamais « mort » dans les étiquettes et les dates (Roman, 25 décembre 2026) ; les histoires gardent leurs mots.
- **Une rangée de choix qui déborde glisse vers la gauche**, elle ne s'empile pas (lignées : deux lignes de noms ; Roman, 25 décembre 2026).
- **Zoom** (Roman, 25 décembre 2026) : la même limite partout sur la roue, jamais bloqué plus tôt à un endroit qu'à un autre ; ce qui est sous les doigts y reste (roue, constellation).
- **La croix** (Roman, 25 décembre 2026) : la même partout, un rond blanc de 40 px (44 au doigt) en haut à droite, `components/Croix.js`. Jamais le mot « Fermer », ni « Annuler » dans une fenêtre qui a déjà sa croix.
- **Le mot « anecdote »**, jamais « récit », dans tout ce qui se lit sur le site (Roman, 25 décembre 2026). Dans le code et les adresses, `recits` reste.
- **« i » d'une anecdote** : lettre jaune sur rond bleu nuit, lisible sur toutes les couleurs. Rien tant que la case est trop petite pour la lettre :
  il apparaît en zoomant (des petits points partout salissaient la roue).
- **Étoile d'une personnalité** : étoile bleu nuit sur rond jaune, à côté du « i », sur les cartes et la fiche, jamais sur la roue.
- **Taille des cases de la roue** (Roman, 24 décembre 2026 : « la différence de taille est trop grande ») : d'un cercle au suivant, une case n'est jamais plus de deux fois plus petite, et environ
  une fois et demie à partir de la quatrième génération. Le centre laisse sa place : ses noms sont petits à l'ouverture (9 px sur téléphone) et grandissent dès qu'on zoome.
- **Photo sur la roue** (Roman, 24 décembre 2026 : « trop grosses ») : elle tient dans sa case, à sa place, et rapetisse avec elle d'une génération à l'autre (10 px au moins) ;
  jamais posée par-dessus les voisines, un nom ou un « i ». Très petite, elle prend un ton sépia clair, le même pour toutes ; elle retrouve ses couleurs en grandissant.
- **Case ou carte choisie** : jamais de contour noir (Roman, 24 décembre 2026 : « trop dur »). Elle est soulevée par une ombre douce, avec un trait fin (1,5 px) de sa propre
  couleur, un peu plus foncée ; les autres pâlissent.
- **L'essentiel d'abord** (Roman, 24 décembre 2026 : « imaginer un parcours utilisateur classique »). Chaque page répond à une question dans l'ordre où un cousin se la pose, et le
  détail s'ouvre au toucher. Une page = une idée en haut, un seul bouton foncé, le reste plus discret ; pas deux fois la même information.
  - **Fiche** (Roman, 25 décembre 2026 : « beaucoup d'informations partout, il faut les garder mais hiérarchiser »), trois niveaux :
    1. **visible tout de suite** : qui (photo, nom d'usage, lien, dates et métier) ; né, mort, marié, enfants, sur deux colonnes ; la **fiabilité** en une ligne (quatre petits traits et un mot, le détail au toucher) ; sa vie, le premier paragraphe seulement, puis « Lire la suite » ;
       une anecdote ; « Ses ancêtres » et « Ses lieux » ;
    2. **replié, une ligne par partie** : une icône, un titre, et dessous ce qu'on y trouve (« 5 éléments, de 1854 à 1930 »). Archives et faits, sa famille (dans cet ordre, Nils), autres anecdotes,
       personnalités liées, images, distinctions, en savoir plus (nom complet, époque, sources) ;
    3. **participer**, à la fin : souvenir, photo, erreur, impression.
    Repliée, une fiche tient en trois écrans de téléphone au plus. Rien n'est retiré ; une recherche ouvre toute seule la bonne partie.
  - **Un élément d'archive** : l'histoire, coupée à quatre lignes si elle est longue ; dessous, en petit, l'étiquette et la source. Plus de onze éléments : huit, puis un bouton.
  - **Anecdotes** (téléphone) : « Pour commencer » en images, puis la date du jour, puis tout par siècle. Dans une anecdote : titre, images, texte ; la fiabilité en un mot en haut, en détail à la fin.
  - **Métiers** (dans l'Arbre depuis le 25 décembre 2026) : une phrase, les barres, puis des questions avec leur réponse en une ligne ; le tableau ou la liste s'ouvre au toucher.
  - **Aperçu des liens** (Roman, 25 décembre 2026) : dans « Archives et faits », chaque lien a sa carte : une image, la source, puis où l'on va (« Voir l'original aux Archives du Nord »), avec ce qu'il faut
    pour l'ouvrir (« abonnement », « compte gratuit »). Image : la page du registre si le site le permet, sinon un petit dessin (registre, arbre, liste, journal, livre, tableau, page), jamais une fausse image.
    Toucher l'image l'agrandit ; toucher le texte ouvre le site.
  - **Fiche élargie** (Roman, 25 décembre 2026) : sur ordinateur, le bord gauche se tire (poignée grise, bleu nuit au survol), de 410 à 1 240 points ; il reste au moins 340 points de roue. Au-delà de 620, les
    aperçus grandissent ; au-delà de 780, ils passent à droite du texte. Un clic sur la poignée : grande, puis normale. La largeur est retenue.
  - **Personnalités** (Roman, 25 décembre 2026 : « c'est ça qui est intéressant ») : une page dans Anecdotes. Une carte chacune : grande image avec sa légende, qui c'est, puis **une phrase qui dit le lien avec Carole ou Olivier**,
    jamais « pour Untel : son neveu ». Les cousins très lointains sont rangés par ancêtre commun, en petits ronds. Sources repliées.
  - **Première visite sur téléphone** : une phrase dit ce que montre la roue ; elle s'efface au premier toucher. Pas de page d'accueil.
- **Fiche** : en-tête en bloc plein de la couleur du grand-parent, grande photo ; anecdote en bloc bleu nuit ; le reste sur fond blanc.
- **Branches** : cases pleines de la couleur du grand-parent.
- **« Ce jour-là »** : bloc jaune. **Anecdote suivante** : bloc bleu nuit. **Chiffres des métiers** : blocs jaune, orange, vert d'eau.
- **Choix entre plusieurs** : piste grise arrondie, choix en cours en bleu nuit. **Bouton secondaire** : gris clair, sans bord.
- **Widget du jour** (`widget-du-jour/modele.js`) : page blanche, roue aux mêmes couleurs, histoire dans un panneau bleu nuit, titre jaune.
- Page du code d'accès (`middleware.js`) : mêmes couleurs ; c'est la première page que voit la famille.

## À faire, à ne pas faire

- Faire : contraste d'au moins 4,5 pour un texte, 3 pour un bouton ou une icône ; un mot à côté de chaque couleur ; 44 px de haut au doigt.
- Faire : les icônes de `components/Icone.js` ; le même mot pour la même action (« Envoyer des photos » partout).
- Ne pas faire : police à empattements, fond beige, angles droits, bandeau foncé, filets noirs, boîte dans une boîte, dégradé décoratif,
  barre de couleur sur un seul côté, petit titre en capitales au-dessus d'un titre, caractère comme × ou ▶ à la place d'une icône.
