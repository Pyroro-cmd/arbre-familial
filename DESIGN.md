# DESIGN.md : l'apparence du site

À lire avant de changer une couleur, une taille ou la place d'un bouton. Fait le 24 décembre 2026 avec la palette de Roman et les
règles du skill « Impeccable » (https://github.com/pbakaus/impeccable, licence Apache 2.0).

## La palette de Roman

| Nom | Couleur | Rôle |
|---|---|---|
| bleu nuit | `#2E4552` | bandeau, choix en cours, bouton principal, centre de la roue, **père** |
| vert d'eau | `#4F9B8F` | page ouverte, interrupteur allumé, barres des métiers, contour au clavier |
| jaune | `#E3C577` | « i » d'un récit, onglet ouvert dans le bandeau, texte sélectionné |
| orange | `#E8A66C` | branche Leman |
| terre cuite | `#D87659` | branche Lepoutre |

Teintes tirées d'elle, plus foncées pour rester lisibles sur du blanc : liens `#2A756B`, **mère**, dates et « ce jour-là » `#C0512F`,
texte `#1B2A32`, texte secondaire `#566872`. Fonds : blanc, et `#F1F5F6` pour la colonne de gauche. Pas d'autre couleur.

## Les grands-parents

Une couleur par grand-parent, la même partout (roue, branches, carte, constellation, fiche). **Côté Carole : couleurs chaudes. Côté
Olivier : couleurs froides.** Les cases deviennent plus claires quand on s'éloigne du centre.

- Carole : van Hille `#E3C577` (André et Noël), Leman `#E8A66C`, Lepoutre `#D87659`.
- Olivier : Certain `#8AA3AF`, Rabourdin `#4F9B8F`, Pennehouat `#A3CDC3`, Auffret `#B9C58C`.

Au choix de chacun : une couleur par nom de famille (« Voir plutôt par nom de famille »).

## L'arbre sur ordinateur

- **La barre du haut sert à choisir** : la façon de regarder à gauche ; les deux, Carole ou Olivier, frères et sœurs, photos à droite.
- **La colonne de gauche sert à comprendre** : où l'on est, le lien de parenté, ce que veulent dire les couleurs.
- **La roue est seule au milieu.** Zoom, « Voir toute la roue » et impression en bas à droite.
- Au clavier : `+`, `-`, flèches, `0` pour toute la roue, `Échap` pour fermer une fiche.
- Téléphone : une seule barre, les choix en bas, à portée de pouce, les couleurs dans les réglages.

## Règles

- Textes : 13, 14, 15, 17, 20, 24, 30 px (11 pour les légendes). Besley pour les titres, Libre Franklin pour le reste.
- Contraste d'un texte : 4,5 au moins ; d'un bouton ou d'une icône : 3 au moins. Une couleur n'est jamais seule à dire quelque chose.
- Angles de 3 px, un trait plutôt qu'une ombre, pas de boîte dans une boîte.
- Pas de barre de couleur sur un seul côté d'une boîte ; pas de petit titre en capitales au-dessus d'un titre.
- Icônes : `components/Icone.js` seulement, jamais un caractère comme × ou ▶.
- Un bouton montre son survol, son choix en cours et le contour au clavier. Au doigt : 44 px de haut.
