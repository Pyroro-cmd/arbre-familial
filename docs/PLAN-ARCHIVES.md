# Plan : enrichir l'arbre avec les archives publiques et les images

Proposé le 10 décembre 2026 (Roman, avec Claude), d'après les messages de Nils du 9 décembre
(étape 2 : bases publiques ; étape 3 : état civil manuscrit ; dispenses de consanguinité).
Statut : **proposé, à valider** (voir « Questions à trancher » en bas).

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

À vérifier en priorité, car probablement des **erreurs de l'arbre** (les époux y apparaissent
comme frère et sœur) : Peronne Delecourt et Guillebeert du Courouble ; Guillebert de Courouble
et Péronne Facon ; Antoine Dillies et Marie Dupret. Les deux Pierre Delebecque mariés à deux
sœurs Delespaul sont peut-être une seule personne en double.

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
        ├── score très sûr + source officielle structurée  ──►  ajouté tout seul
        └── sinon  ──►  page /trouvailles : Valider / Rejeter / Pas la bonne personne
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

La seule action humaine qui reste : **un clic par trouvaille douteuse, et la validation de
chaque nouvelle personne** avant qu'elle entre dans l'arbre (sinon une erreur se propage à
toute sa branche).

## 3. Les images : automatiques et privées

Décision de Roman (10 décembre 2026) : nous sommes responsables de ces images, elles ne sont
pas publiées publiquement.

- **Récupération sans main humaine** : le connecteur télécharge l'image lui-même. Quand le site
  le permet, il passe par IIIF (Gallica, certaines archives) et ne prend que la zone utile
  (l'acte ou l'article, pas toute la page). Pour un registre, Claude repère le cadre de l'acte
  sur la page et l'image est recadrée automatiquement.
- **Stockage privé** : nouveau compartiment Supabase `documents`, **non public**. Chemin :
  `documents/<id personne>/<source>-<identifiant>.jpg`, plus une vignette.
- **Affichage réservé à la famille** : sur la fiche, les images apparaissent après avoir tapé
  une fois un « code famille » (différent du code admin, haché dans `admin_config`). Le
  serveur Vercel crée alors des liens temporaires (valables 1 heure) ; aucun lien permanent,
  pas d'indexation par les moteurs de recherche.
- Chaque image garde sa source, sa cote et sa date de récupération (Gallica demande de citer
  la source). Retrait possible d'une image à tout moment par le code admin.
- **Photos de famille** : la page `/photos` (envoi groupé) existe déjà. Ajout prévu : Claude
  propose la personne à partir du nom du fichier ou de l'écriture au dos de la photo, il
  suffit de confirmer.
- Personnes peut-être vivantes (sans décès et nées après 1925, 3 aujourd'hui) : exclues de la
  moissonneuse.

## 4. Les étapes, en petits objectifs

Chaque étape a un objectif chiffré et un test. On ne passe à la suivante que si le test est bon.

### Étape A : les fondations (1 ou 2 soirées)
1. Migration Supabase : nouvelle table `trouvailles` et nouveau compartiment privé `documents`
   (rien de changé dans les tables existantes).
2. Fonctions SQL protégées par code : `trouvailles_a_verifier`, `valider_trouvaille`,
   `rejeter_trouvaille` (même modèle que `moderer_photo`).
3. Page `/trouvailles` (comme `/photos/valider`) et images privées sur la fiche (code famille).
4. **Test** : y mettre à la main l'image du registre matricule de Théophile Pennehouat et
   vérifier toute la chaîne (stockage privé, validation, affichage avec le code).

### Étape B : la moissonneuse et Gallica (presse, concours, Journal officiel)
1. `scripts/moisson/` : un tronc commun (liste des personnes, score, écriture dans
   `trouvailles`, mémoire des recherches déjà faites pour ne pas les refaire) et un premier
   connecteur Gallica (API de recherche SRU + IIIF pour l'image de l'article).
2. Workflow GitHub Actions `moisson.yml` : chaque nuit et à la demande.
3. **Test** : les 336 personnes de l'époque visée ; objectif au moins 8 trouvailles sur 10
   justes parmi les 20 premières validées. Sinon on resserre le score.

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
1. **Test de lecture d'abord** : 10 actes déjà connus (date et lieu dans l'arbre), lus par
   Claude (image). Objectif : 9 sur 10 avec date, noms et parents justes. Comparer si besoin
   avec Transkribus (modèles pour registres paroissiaux et état civil français, payant
   au-delà d'un quota).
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
- Rien n'est supprimé automatiquement. Les migrations ne touchent pas les tables existantes
  sans prévenir.

## 6. Questions à trancher avant l'étape A

1. **Textes tirés des archives** : restent publics comme aujourd'hui (seules les images sont
   privées), ou réservés eux aussi à la famille ?
2. **Lecture des écritures** : gratuite mais lente (Roman ou Nils lancent des lots dans leur
   discussion Claude, avec le navigateur), ou automatique la nuit (clé API Claude payante,
   rangée dans les secrets GitHub) ?
3. **Ajout automatique** des trouvailles très sûres sans clic, oui ou non ?
4. **Qui reçoit le code famille** : seulement Roman et Nils, ou toute la famille à Noël ?
