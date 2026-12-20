# Plan : enrichir l'arbre avec les archives publiques et les images

Proposé le 10 décembre 2026 (Roman, avec Claude), d'après les messages de Nils du 9 décembre
(étape 2 : bases publiques ; étape 3 : état civil manuscrit ; dispenses de consanguinité).
Statut : **validé par Roman le 10 décembre 2026** (décisions en section 6).

## 1. Ce que disent nos données (comptes faits le 10 décembre 2026 sur `people.json`)

- 2 903 personnes. Par époque (naissance, sinon décès) :
  - avant 1550 : 425 ;
  - 1550 à 1792 (registres paroissiaux, écrits à la main, parfois en latin) : **1 687** ;
  - 1793 à 1902 (état civil) : 200 ;
  - après 1902 : 18 ; sans date : 573.
- **1 571 événements ont déjà une date précise et un lieu** (naissance ou décès) : ce sont
  autant d'« adresses » d'actes à aller chercher, sans recherche à l'aveugle.
- Lieux les plus fréquents : Tourcoing (290), Conflans-Sainte-Honorine (211), Roubaix (148),
  Lanrivain (64), Beaune (54), Andrésy (47), Bousbecque (46), Marcq-en-Barœul (43).
  Donc d'abord les départements du Nord, des Yvelines et des Côtes-d'Armor, puis la Belgique
  (Néchin, Mouscron, Dixmude), la Côte-d'Or, l'Eure-et-Loir et la Dordogne.
- Personnes visées par les bases nationales (étape 2) : environ 336 (nées après 1780 ou
  mortes après 1810). Dont 38 hommes nés entre 1847 et 1921 (registres matricules),
  23 hommes nés entre 1864 et 1900 (guerre de 1914), 37 hommes nés entre 1770 et 1797
  (soldats de l'Empire).
- 46 personnes seulement ont déjà des « Archives et faits ». 0 photo.
- Sources actuelles : surtout l'arbre Geneanet de patber33. Donc beaucoup de faits ne sont
  pas encore vérifiés sur l'acte.

### Mariages entre parents déjà visibles dans l'arbre

Calcul automatique : pour chaque couple, on cherche un ancêtre commun à 5 générations au plus.
27 couples ont un ancêtre commun. Le degré canonique est le nombre de générations entre
l'ancêtre commun et l'époux le plus éloigné. **15 couples sont au 4e degré ou moins, donc
ont dû demander une dispense** (si l'arbre est juste) :

| Couple | Degré | Époque (naissance) |
|---|---|---|
| Joseph (Henri) Certain et Marie Geneviève Émilie Jollivet | 4 | 1871 |
| César Auguste Besnard et Marie Marguerite Hache | 4 | 1803 |
| Charles Robert van Hille et Virginie Louise van Woumen | 2 (cousins germains) | 1799 |
| Louis Ligneau et Marie Madeleine Scholastique Ligneau | 3 | 1720 |
| Alain Riou et Françoise Riou | 2 | 1674 |
| Nicolas Hure et Marie Ribaut | 4 | 1648 |
| Guillaume Delebecque et Marie Jeanne Lézy | 4 | 1645 |
| Frédéric Delecourt et Marie Dumortier | 3 | 1634 |
| Philippe Bernard et Marie Duburcq | 4 | 1632 |
| Mathieu Desmettre et Jeanne Desrousseaux | 4 | 1627 |
| Elisabeth Lecomte et Jacques Roussel | 4 | 1619 |
| Pierre Delebecque et Marie Delespaul | 3 | 1616 |
| Pierre Delebecque et Philippine Delespaul | 3 | 1613 |
| Guillebert de Courouble et Peronne Delecourt | 2 | 1510 |
| Bernadette van Hille et Gérard Émile van Hille | 2 | XXe siècle |

### Vérification des 3 couples « frère et sœur » (10 décembre 2026, sur la source en ligne)

Les trois viennent de l'arbre Geneanet de J.-H. Favre (favrejhas), ascendance de Germaine
Lepoutre, vers 1500 à 1560, jamais vérifiés sur actes.

1. **Peronne Delecourt et Guillebeert du Courouble : erreur de NOTRE import.** La source a
   deux Peronne Delecourt (1505-1542) : n° 1 (fille de Jehan Delecourt et Jehane Willant,
   mariée à Guillebert de Courouble et à Guillebert Facon) et n° 3 (fille de Jean Delecourt,
   mère inconnue, mariée à Guillebeert du Courouble). Notre import les a fusionnées en une
   seule (`fv_delecourt1505`). De plus, Guillebeert du Courouble (1510-1556, `fv_ducouroubl1510`)
   et Guillebert de Courouble (vers 1510-après 1560, `fv_decouroubl1510`) sont très
   probablement le même homme saisi deux fois (même nom, même année, même épouse, père
   « Jehan de Courouble », mère « Jehan(n)e Willant »). Une fois le doublon retiré, Guillebert
   et Peronne sont **cousins germains** (leurs mères, Jehane et Jehanne Willant, sont sœurs,
   filles de Guillebert Willant) : dispense du 2e degré probable.
2. **Guillebert de Courouble (vers 1535) et Péronne Facon : erreur de la source.** Sur la
   fiche de Peronne Delecourt n° 1, l'auteur a réuni deux familles venues de deux arbres
   différents (Facon d'après la généalogie van Hoegaerden). Péronne Facon y devient la
   demi-sœur de son mari, ce qui est impossible. Correction proposée : Péronne Facon garde
   son père Guillebert Facon, mère inconnue.
3. **Antoine Dillies et Marie Dupret : erreur de la source.** Chrétienne Dubois, née vers
   1545, y est mère de Marie Dupret née en 1557 (à 12 ans) et d'Antoine Dillies. Deux arbres
   différents ont été réunis. Hypothèse : Chrétienne est la mère de Marie, veuve d'André
   Dupret († 1573), remariée à Andrieu Dillies, dont Antoine serait le fils d'un premier
   mariage (donc demi-frère par alliance, sans lien de sang). Pas de correction sûre sans acte.

Le doublon possible de Pierre Delebecque (marié à Philippine puis à Marie Delespaul) vient de
deux listes différentes de la même source (ascendances de Germaine Lepoutre et de Germaine
Leman) : à vérifier sur les registres de Roubaix.

## 2. Le principe : une « moissonneuse » qui travaille seule, et un clic pour valider

```
Liste des personnes à chercher (Supabase)
        │
        ▼
GitHub Actions, chaque nuit  ──►  un « connecteur » par source (Gallica, Léonore, archives…)
        │                          1 requête par seconde au plus, heures creuses
        ▼
Table « trouvailles » + images dans un stockage PRIVÉ (« documents »)
        │   score de correspondance (nom, prénom, année ± 1, lieu)
        └── tout est ajouté tout seul sur la fiche, avec son indice de confiance
            (« sûr » 80 à 100, « probable » 50 à 79, « à vérifier » moins de 50)
            et un bouton « Ce n'est pas la bonne personne » pour retirer
                                │
                                ▼
                 persons.archives  +  export JSON/SQL dans scripts/archives/ (règle 3)
                                │
                                ▼
         Nouveaux noms trouvés (parents, frères, sœurs) = nouvelles personnes à chercher
         la nuit suivante (effet « exponentiel »), après validation humaine.
```

Pourquoi GitHub Actions : l'espace de travail de Claude ne peut pas joindre la plupart des
sites d'archives (liste blanche réseau). Les machines de GitHub, si. Elles sont gratuites pour
un dépôt public. La clé Supabase d'écriture (`service_role`) va dans les **secrets GitHub**,
jamais dans un fichier (le dépôt est public).

Décision de Roman : automatiser au maximum, même quand la source n'est pas sûre, en
affichant l'indice de confiance. Seule exception proposée : **une nouvelle personne** (un
parent trouvé dans un acte) entre dans l'arbre avec le badge « à vérifier », mais la
moissonneuse ne cherche ses propres ancêtres que si sa confiance est au moins « probable ».
Sinon une erreur se propagerait à toute une branche, nuit après nuit.

## 3. Les images : automatiques, stockées chez nous, visibles sans code

Décisions de Roman (10 décembre 2026) :
- pas de code famille : les images s'affichent directement sur la fiche, sans connexion ni
  bouton ; le lien du site n'est partagé qu'avec la famille ;
- les textes tirés des archives restent publics ;
- les images peuvent être stockées dans notre base.

Mise en œuvre :
- **Récupération sans main humaine** : le connecteur télécharge l'image lui-même (IIIF quand
  le site le permet, pour ne garder que l'acte ou l'article), la réduit (format WebP, environ
  150 Ko) et la range dans un compartiment Supabase **public** `documents` :
  `documents/<id personne>/<source>-<identifiant>.webp`.
- **Pas d'indexation** : balise `noindex` et `robots.txt` pour que Google et les autres
  moteurs ne listent ni le site ni les images. Limite honnête : toute personne qui a le lien
  voit tout, comme aujourd'hui pour le reste du site.
- **Droits** : chaque image garde sa source, sa cote, sa licence et sa date de récupération,
  affichées sous l'image. Gallica : usage non commercial libre en citant la source.
  Wikimedia Commons : licences libres, crédit obligatoire. Archives départementales : les
  conditions changent d'un département à l'autre ; si un service interdit la republication,
  on garde le lien et la transcription, sans l'image.
- **Place** : le plan gratuit de Supabase donne 1 Go de fichiers, soit plusieurs milliers
  d'images à 150 Ko. On surveille la page « Usage ».

### Une image représentative pour chaque personne

Ordre de priorité des personnes : d'abord les lignées directes les plus proches (générations
0 à 6, environ 190 personnes), puis les personnalités notables (trouvées par Wikidata,
Léonore, la presse, les décorations), puis le reste.

Pour chaque personne, la moissonneuse prend **la meilleure image disponible**, dans cet ordre :
1. un portrait : photo de famille (`/photos`), Wikidata/Wikimedia Commons pour les notables,
   Gallica (presse, photos d'agence), dossier Léonore ;
2. l'acte qui la concerne, recadré, avec **sa signature** quand elle existe (étape D) ;
3. son lieu : l'église de son baptême ou de son mariage, ou sa commune (Wikimedia Commons, cartes
   postales anciennes de Gallica) ;
4. son métier : une planche ancienne libre de droits (par exemple l'Encyclopédie de Diderot
   sur Gallica) pour un tisserand, un laboureur, un meunier…

La fiche montre l'image choisie avec une étiquette claire : « Portrait », « Signature »,
« Son village », « Son métier ».

### Geneanet

Ses conditions d'utilisation encadrent l'usage des robots, et le site refuse les lectures
automatiques (vérifié le 10 décembre 2026). Les photos qu'on y trouve appartiennent à ceux
qui les ont déposées. Solution retenue : **recherche assistée**. Dans une discussion Claude,
Claude ouvre les fiches Geneanet une par une dans le navigateur, comme une personne, en
commençant par la liste prioritaire. Il note les photos trouvées et qui les a déposées.
Roman choisit, puis l'import par adresse web (déjà présent sur le site) range l'image chez
nous. Pour les photos de famille déposées par des cousins, on peut aussi leur écrire.

## 4. Les étapes, en petits objectifs

Chaque étape a un objectif chiffré et un test. On ne passe à la suivante que si le test est bon.

### Étape A : les fondations (1 ou 2 soirées)
1. Migration Supabase : nouvelle table `trouvailles` et nouveau compartiment public
   `documents` (rien de changé dans les tables existantes).
2. Ajout automatique dans `persons.archives`, avec deux nouveaux champs par élément :
   `img` (chemin de l'image) et `conf` (indice de confiance de 0 à 100).
3. Fiche : image affichée directement, avec sa source et un badge de confiance (« sûr »,
   « probable », « à vérifier ») ; bouton « Ce n'est pas la bonne personne » qui retire
   l'élément (code admin), et `noindex` sur tout le site.
4. **Test** : l'image du registre matricule de Théophile Pennehouat, rangée chez nous et
   affichée sur sa fiche. **Fait le 10 décembre 2026.**

Constats de l'étape A : une page de registre fait environ 1 Mo sans réduction (1 Go = environ
1 000 pages) : il faudra réduire les images (WebP) avant de les ranger. Les envois partent de
Paris (`x-region: eu-west-3`), sinon le site des Côtes-d'Armor ne répond pas. Les secrets
GitHub ne peuvent pas être écrits depuis l'espace de travail de Claude : la moissonneuse
pourra tourner dans Supabase (fonction + `pg_cron`) plutôt que sur GitHub Actions.

### Étape B : la moissonneuse d'images (dans Supabase) et la galerie

Choix de Roman (10 décembre 2026) : la moissonneuse tourne dans Supabase (fonction + tâche
programmée `pg_cron`), gratuite, sans mot de passe à transmettre. But : une ou plusieurs
images par personne, une en **photo de profil**, toutes dans une **galerie** sur la fiche.

1. **Table `images`** : une ligne par image (personne, chemin dans `documents`, sorte :
   portrait, document, signature, lieu ou métier ; source, licence, lien d'origine,
   confiance). Une image de lieu (église de Tourcoing…) est rangée une fois et reliée à
   toutes les personnes nées ou mariées là.
2. **Photo de profil choisie toute seule**, dans cet ordre : photo de famille validée,
   portrait trouvé (le plus sûr), document qui la nomme (avec signature si possible), son
   village ou son église, son métier. Une étiquette dit ce que c'est (« Portrait »,
   « Son village »…). Personne ne doit rester sans image.
3. **Galerie sur la fiche** : vignettes sous la photo de profil, clic = grande image avec
   source et badge de confiance, et « Ce n'est pas la bonne personne ? ».
4. **File d'attente** : d'abord la lignée directe la plus proche (parents, grands-parents,
   arrière-grands-parents… : 186 personnes jusqu'à la génération 6), puis les personnes avec
   des faits marquants (archives, décorations, anecdotes, récits : environ 210), puis les
   autres, génération par génération.
5. **Chaque nuit** : la tâche lance la fonction par petits lots (10 personnes, quelques
   minutes d'écart, de 1 h à 6 h, depuis Paris). Pour chaque personne : Wikidata et
   Wikimedia Commons (portraits des notables, églises et villages), Gallica (presse,
   photos d'agence, cartes postales, planches de métiers), puis les autres bases de
   l'étape C. Les images sont demandées déjà réduites (IIIF de Gallica, vignettes de
   Wikimedia) : environ 150 à 300 Ko chacune, 4 images au plus par personne.
6. **Test** : les 28 personnes les plus proches (générations 0 à 3) d'abord ; on regarde le
   résultat ensemble avant de lancer tout l'arbre. **Fait le 11 décembre 2026** : 23 personnes
   (les 5 autres sont peut-être vivantes), 23 avec une image de lieu, aucun portrait trouvé.
   La tâche de nuit continue sur la lignée directe jusqu'à la génération 6.

Constats de l'étape B : Gallica refuse aussi les serveurs de Supabase (403) : Gallica se
fait dans les discussions, avec le navigateur. Wikidata n'a pas de portrait pour la famille :
les vrais portraits viendront de la famille, de Geneanet (recherche assistée) et de Gallica.

Limite honnête : la photographie date de 1839. Pour les ancêtres d'avant 1850 environ (la
grande majorité de l'arbre), il n'existe pas de portrait : leur image sera un acte, leur
village ou leur métier. Les vraies photos des générations proches viendront surtout de la
famille (`/photos`) et de la recherche assistée sur Geneanet par Claude.

### Étape C : les autres bases nationales
Un connecteur par source, dans cet ordre (du plus simple au plus difficile) :
1. **Léonore** (Légion d'honneur, décédés avant 1977) : les ~336 personnes.
2. **Mémoire des hommes** (morts pour la France) : les 23 hommes de la guerre de 1914, puis
   1939-1945. Pas d'API connue : lecture des fiches par navigateur, ou listes publiques
   (MémorialGenWeb publie des listes par département de naissance sur data.gouv.fr).
3. **Registres matricules** (38 hommes, d'abord Côtes-d'Armor où on sait déjà lire, puis Nord
   et Yvelines).
4. **Soldats de l'Empire** (37 hommes nés entre 1770 et 1797).
5. **Brevets d'invention** et **concours** : seulement si des noms ressortent de la presse.

### Étape D : l'état civil et les registres paroissiaux (lecture des écritures à la main)
1. **Décision de Roman : pas de clé API.** La lecture se fait par Claude, petit à petit,
   dans les discussions de Roman ou Nils : « lis le lot suivant ». La moissonneuse prépare
   les lots la nuit (images des pages déjà téléchargées et rangées, liste des actes à
   trouver) ; Claude lit, écrit les faits et les ajoute. Test d'abord sur 10 actes déjà
   connus : objectif 9 sur 10 avec date, noms et parents justes.
2. Un connecteur par service d'archives, dans l'ordre des lieux : **Nord** (Tourcoing,
   Roubaix…), **Yvelines** (Conflans, Andrésy), Côtes-d'Armor, Belgique, puis le reste.
   Chaque site a sa visionneuse : il faut un petit module par site.
3. Méthode : on part des 1 571 événements déjà datés et situés. Après 1792, la table
   décennale donne le numéro de l'acte ; avant 1792, on feuillette le registre de l'année à
   partir de la date, la lecture s'arrête dès que l'acte est trouvé.
4. Ce qui est lu : transcription complète, parents, parrains et marraines, témoins, métiers,
   signatures, **et la mention d'une dispense** dans les actes de mariage (degré et date).
5. Les nouveaux noms deviennent des « nouvelles personnes proposées » (validation humaine),
   qui seront cherchées la nuit suivante.

### Étape E : les dispenses de consanguinité
1. Corriger d'abord les 3 couples « frère et sœur » (probables erreurs) et le doublon Pierre
   Delebecque.
2. Pour les 15 couples du tableau : chercher dans l'acte de mariage la mention de dispense
   (étape D), puis le dossier : avant la Révolution, en général aux Archives départementales,
   série G (évêchés) ; après le Concordat, souvent encore aux archives du diocèse (il faut leur
   écrire). La conservation est très inégale selon les diocèses.
3. Le tableau de parenté d'une dispense ajoute des ancêtres : ils passent par « nouvelles
   personnes proposées ».
4. Bonus pour le site : signaler sur la fiche « mariage avec dispense du 3e degré » et relier
   les deux époux à leur ancêtre commun.

## 5. Règles de prudence (à garder dans les connecteurs)

- Respecter les sites : 1 requête par seconde au plus, la nuit, un nom d'outil clair. Ne
  télécharger que les pages utiles, jamais des registres entiers.
- Lire les conditions de réutilisation de chaque service d'archives avant d'écrire son
  connecteur (elles changent d'un département à l'autre).
- **Pas d'automatisation sur Geneanet ni FamilySearch** (leurs conditions l'interdisent) :
  ils restent des liens de recherche sur la fiche.
- Chaque fait garde son niveau de preuve : acte lu, base officielle, ou arbre en ligne.
- Personnes peut-être vivantes (sans décès et nées après 1925, 3 aujourd'hui) : exclues de
  la moissonneuse et sans image automatique.
- Rien n'est supprimé automatiquement. Les migrations ne touchent pas les tables existantes
  sans prévenir.

## 6. Décisions prises (Roman, 10 décembre 2026)

1. Textes tirés des archives : publics.
2. Images : stockées chez nous, visibles directement, sans code ; lien partagé à la famille.
3. Lecture des écritures : par Claude dans les discussions, petit à petit, sans clé API.
4. Ajout automatique de tout, avec l'indice de confiance affiché.
5. Moissonneuse sur GitHub Actions : d'accord si gratuite (c'est le cas pour un dépôt public).

Reste à valider : les corrections de l'arbre proposées en section 1 (fusion du doublon
Guillebert/Guillebeert de Courouble, séparation des deux Peronne Delecourt, mère de Péronne
Facon inconnue).

## 7. Bilan et prochaines étapes (20 décembre 2026, Roman)

Comptes faits dans la base le 20 décembre 2026 (ancêtres directs, par génération ; 0 = Carole et Olivier) :

| Génération | Ancêtres | Sans « Archives et faits » | Sans naissance | Sans décès | Sans parents | Avec image |
|---|---|---|---|---|---|---|
| 2 | 8 | 7 | 0 | 0 | 0 | 8 |
| 3 | 14 | 12 | 0 | 2 | 0 | 14 |
| 4 | 28 | 22 | 0 | 2 | 3 | 25 |
| 5 | 50 | 39 | 9 | 8 | 10 | 38 |
| 6 | 80 | 69 | 11 | 13 | 14 | 58 |
| 7 | 125 | 120 | 23 | 22 | 20 | 84 |
| 8 | 209 | 204 | 52 | 54 | 64 | 130 |

Autres chiffres : 2 699 ancêtres directs sur 2 919 fiches ; 2 657 sans aucun élément « Archives et faits »
(les dates viennent surtout de Geneanet, sans acte lu) ; 2 319 sans métier ; 1 photo envoyée en attente de
validation sur `/photos/valider` ; 22 trouvailles, toutes ajoutées.

Ordre proposé (du plus utile au moins utile) :
1. **Prolonger les bouts de lignée proches** (générations 4 à 7, 47 personnes sans parents). En premier les
   3 de la génération 4 : Catherine Cévère (`cevere_c`, v. 1820), Céleste Hortense Vimont (`fv_vimont1833`,
   1833-1916), Paul Auffret (`auffret_p`, v. 1820, mort av. 1889) ; puis la génération 5 (Agache, Vercamer,
   Jacquot, Pinsivy, Grivot, Hervault, Le Coedic, Dufour, Fery, Saladin). Méthode : acte de mariage (il donne
   les parents), puis naissance.
2. **Sourcer les ancêtres proches** (étape D, lecture par lots) : générations 2 à 5, 80 personnes sans acte lu.
   Pour chacune : naissance, mariage, décès, avec lien direct vers l'image. Remplit aussi les métiers.
3. **Combler les dates** des générations 5 à 7 : 43 naissances et 43 décès manquants.
4. **Fin de l'étape C** : Léonore (Légion d'honneur), registres matricules (38 hommes), Soldats de l'Empire
   (37 hommes nés 1770-1797).
5. **Étape E** : dispenses de consanguinité pour les 15 couples apparentés.
6. **Côté famille** (Noël) : valider la photo en attente, envoyer l'album Certain (16 photos de Nils),
   envoyer le lien du site, interroger les anciens, obtenir le fichier du documentaire de Gérard.
