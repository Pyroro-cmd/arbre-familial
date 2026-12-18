# CLAUDE.md : règles et mémoire partagée du site « Arbre de Carole et Olivier »

Ce fichier est la mémoire commune du projet. Roman et Nils travaillent chacun depuis leur
propre compte Claude : aucun des deux Claude ne voit les discussions de l'autre. **Ce fichier,
sur GitHub, est la seule mémoire partagée.** Ce qui n'y est pas écrit sera oublié.

Il est volontairement court, car il est relu à chaque message. Le détail est dans `docs/` et ne
se lit que quand le sujet le demande :
- `docs/TECHNIQUE.md` : code, base Supabase, fonctionnement détaillé de la roue, de la carte,
  des fiches, de la moissonneuse, des portraits ;
- `docs/PISTES.md` : détail de chaque piste de recherche (sources, cotes, méthodes, essais) ;
- `docs/JOURNAL.md` : journal complet depuis le 8 décembre 2026 ;
- `docs/SOURCES.md`, `docs/PLAN-ARCHIVES.md` : sources à mobiliser, plan archives et images.

## Règles obligatoires (à chaque message, sans exception)

1. **Au début de CHAQUE message reçu** : `git pull` sur `main` (si le dépôt n'est pas encore
   ouvert dans la discussion, le cloner : `https://github.com/Pyroro-cmd/arbre-familial`).
   Si `CLAUDE.md` a changé, le relire (au moins « État actuel », « Décisions » et le haut du
   « Journal ») : l'autre personne a peut-être avancé entre-temps.
2. **À la fin de CHAQUE réponse où quelque chose a avancé** (code, base, contenu, mais aussi
   une décision, une idée retenue, un problème trouvé, une question en attente) :
   - mettre à jour ce fichier : une ligne en haut du « Journal » **et la même ligne en haut de
     `docs/JOURNAL.md`** ; garder ici les 10 dernières lignes seulement (supprimer la plus
     ancienne d'ici, elle reste dans `docs/JOURNAL.md`) ; mettre à jour « État actuel »,
     « Décisions », « En cours » ou « Pistes » si besoin, en une ou deux lignes ; le détail
     d'une piste va dans `docs/PISTES.md`, le détail technique dans `docs/TECHNIQUE.md` ;
   - mettre à jour `README.md` si une fonction visible du site a changé ;
   - `npm run build` doit réussir si du code a changé ;
   - **un seul commit avec le code et ce fichier, puis `git push` sur `main` tout de suite**.
   Une réponse n'est pas terminée tant que le push n'est pas fait.
   Si le push est refusé parce que l'autre a poussé entre-temps : `git pull --rebase`,
   régler les conflits (dans `CLAUDE.md` et `docs/`, garder les lignes des deux), puis repousser.
3. **Base Supabase** : toute modification de structure passe par une migration nommée
   (`apply_migration` du connecteur Supabase) et le même SQL est copié dans
   `supabase/migrations/AAAAMMJJHHMMSS_nom.sql`. Les ajouts de contenu (archives, faits) sont
   tracés dans `scripts/archives/` (un JSON lisible + le SQL appliqué) ; mettre à jour aussi la
   copie de secours `public/data/people.json` et vérifier qu'aucun lien n'est cassé. Il n'y a
   qu'une base : celle du site en ligne. Prévenir avant toute migration qui touche une table
   existante. Ne jamais supprimer de données sans l'accord explicite de la personne qui demande.
4. **Secrets** : le dépôt est public. Jamais de clé, mot de passe, code d'accès au site ou code
   de validation des photos dans un fichier, un commit ou une pull request. `.env.local` reste
   hors du dépôt. Ne jamais relancer `scripts/seed.py` (il recharge toute la base). Ne jamais
   modifier `archive/artefact-original.zip`.
5. **Textes du site** en français simple. Messages de commit en français.
6. **Économiser les jetons** : préférer le texte d'une page ou d'un index à une capture d'écran,
   lire seulement la partie utile d'un fichier, ouvrir `docs/` seulement si le sujet le demande.

Des contrôles automatiques aident : GitHub Actions signale tout envoi qui modifie le code
sans modifier ce fichier, et dans Claude Code des rappels font `git pull` à chaque message et
empêchent de terminer si `CLAUDE.md` n'est pas à jour ou si le push n'est pas fait.

## Liens

- Site en ligne : https://arbre-familial-indol.vercel.app
- Dépôt GitHub (public) : https://github.com/Pyroro-cmd/arbre-familial (branche `main`)
- Vercel : https://vercel.com/romanswork/arbre-familial (équipe `romanswork`, plan Hobby)
- Supabase : https://supabase.com/dashboard/project/xgtishsidyfykzddimfq
  (projet « Arbre Certain van Hille », id `xgtishsidyfykzddimfq`, région eu-central-1)
- Clés API Supabase : https://supabase.com/dashboard/project/xgtishsidyfykzddimfq/settings/api-keys

## Équipe

- **Roman** (GitHub `Pyroro-cmd`) : propriétaire de GitHub, Vercel et Supabase. Valide les photos.
- **Nils** (GitHub `Nilsct-prog`, nils.certain@gmail.com) : collaborateur GitHub et membre
  Supabase. Pousse directement sur `main`, comme Roman.

## Déploiement

- Chaque push sur `main` est publié automatiquement par Vercel en 1 à 2 minutes.
- Le dépôt est public : Vercel (plan gratuit) publie aussi les commits de Nils (vérifié le
  9 décembre 2026 avec son premier push direct).
- Pour vérifier un déploiement sans ouvrir Vercel :
  `gh api repos/Pyroro-cmd/arbre-familial/commits/<commit>/status` (ligne « Vercel »).
- Si un déploiement apparaît « Blocked » sur Vercel (le dépôt est repassé en privé, par
  exemple) : prévenir Roman. Solution de secours qui marche : pousser sur une branche
  `prenom/sujet`, ouvrir une pull request, et Roman la fusionne avec « Create a merge commit ».

## Décisions

- Pas de pastilles « à savoir » sur la roue (choix de Nils, 9 décembre 2026 : jugées pas
  jolies).
- Roue : **une seule taille de texte par cercle**, quelle que soit la largeur de la case ; les
  cases trop étroites passent ensemble à une taille plus petite, la même pour toutes (choix de
  Nils, 15 décembre 2026 ; remplace la règle du 9 décembre par parents et fratries).
- Roue : pas de conjoint dans les cases, pas de prénoms du milieu (« Monique Pennehouat ») ;
  légende « Familles alliées » repliée au départ (choix de Nils, 15 décembre 2026).
- Forme Arbre : une branche à la fois au départ (van Hille), en entier, avec ‹ › pour passer
  aux suivantes ; carte cadrée sur l'Europe dans tous ses onglets ; Récits : un récit au hasard
  ouvert d'office, bouton « Récit suivant » ; photo de profil jamais prise d'un lieu (choix de
  Nils, 15 décembre 2026).
- Roue : fratries rangées comme sur l'ancien site, parents au-dessus de toute la fratrie
  (choix de Nils, 9 décembre 2026 : plus simple à comprendre).
- Pas de noms de branches sur la roue (choix de Nils, 9 décembre 2026).
- Site maison Next.js + Supabase + Vercel, plutôt que Gramps Web (décembre 2026).
- Site réservé à la famille par un code d'accès unique (choix de Nils avec l'accord de Roman,
  12 décembre 2026 ; avant : site public sans connexion). Niveau choisi : « porte d'entrée »
  (`middleware.js`), pas de verrou sur les tables Supabase. Le code n'est écrit nulle part dans le
  dépôt ni dans ce fichier : le demander à Nils ou à Roman. Les photos envoyées sont publiées
  seulement après validation.
- Dépôt GitHub public (9 décembre 2026) pour que Nils publie sans abonnement Vercel payant.
  Vérifié : aucun secret dans l'historique. Alternative si besoin : Netlify Pro (20 $/mois,
  membres illimités).
- Mémoire partagée = ce fichier, mis à jour et poussé à chaque réponse.
- Claude in Chrome (Roman, 18 décembre 2026) : extension installée dans le Chrome de Roman ; à utiliser pour
  les sites qui refusent le navigateur cloud de Claude (Westhoek verbeeldt, historischekranten.be).
- Geneanet (choix de Roman, 10 décembre 2026) : Claude choisit lui-même les photos trouvées
  par la recherche assistée, sans attendre sa validation.
- Supabase (Roman, 10 décembre 2026) : Claude peut faire les demandes Supabase sans lui
  redemander à chaque fois.
- Archives et images (choix de Roman, 10 décembre 2026, détails dans `docs/PLAN-ARCHIVES.md`) :
  images récupérées automatiquement et stockées chez nous (compartiment public `documents`),
  affichées directement sans code ni bouton, site en `noindex`, lien partagé à la famille
  seulement ; textes publics ; tout est ajouté automatiquement avec un indice de confiance ;
  lecture des actes par Claude dans les discussions, sans clé API ; moissonneuse dans Supabase
  (fonction + tâche programmée chaque nuit, choix de Roman du 10 décembre 2026) ; pas d'automatisation sur Geneanet (recherche
  assistée dans le navigateur, puis import par adresse web).
- Images des personnes (choix de Roman, 10 décembre 2026) : but = une ou plusieurs images par
  personne, dont une montrée directement en photo de profil, et une galerie dans la fiche.
  Ordre : lignée directe la plus proche d'abord (parents, grands-parents…), puis personnes
  avec des faits marquants, puis les autres.
- Sources (choix de Nils, 12 décembre 2026) : chaque élément « Archives et faits » pointe vers
  le document lui-même quand il est en ligne (visionneuse avec le numéro de vue, par exemple
  AD76 `/ark:/50278/<id>/dao/0/<vue>`, ou image IIIF `…/FOND.TIF/full/full/0/default.jpg`),
  jamais vers l'accueil du site si un lien direct existe.
- Fratries (choix de Nils, 13 décembre 2026) : **toujours créer une fiche pour chaque frère et sœur d'un
  ancêtre direct**, reliée aux parents et aux autres frères et sœurs, même si l'on ne connaît qu'une date. Seuls
  les enfants mort-nés (ou sans prénom) n'ont pas de fiche : ils sont notés dans un élément « Archives et faits »
  de la fiche d'un parent. Pour les autres collatéraux (enfants des oncles et tantes, par exemple), pas de fiche :
  une liste dans la fiche du parent suffit (choix de Nils du 12 décembre 2026 pour les enfants de Nicolas).
- Origines (choix de Roman, 10 décembre 2026) : un seul bouton « Origines » sur la carte, simple,
  avec les pourcentages par région et les arrivées de peuples estimées ; pas d'onglet en plus.

## Technique (résumé ; détail dans `docs/TECHNIQUE.md`)

- Next.js 14 (App Router), React 18, `@supabase/supabase-js`, `maplibre-gl`. Local : `npm install`
  puis `npm run dev`. Variables : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  (clé publique, outil Supabase `get_publishable_keys`), déjà réglées sur Vercel.
- Code : `components/App.js` (coquille), `Wheel.js` + `lib/wheelLayout.js` (roue), `Crown.js`
  (ancien), `Tree.js` (arbre), `MapView.js` (carte, Origines), `Fiche.js` (fiche), `Metiers.js` +
  `lib/metiers.js` (métiers), `lib/model.js`.
  Données : `app/api/arbre/route.js` (Supabase, cache 2 min) ; copie de secours `public/data/`.
- Accès : code commun vérifié par `middleware.js` et les fonctions `acces_jeton` / `acces_ok`
  (seul le haché est gardé, dans `admin_config`).
- Base : table `persons` (≈2 900 personnes ; JSON `parents`, `children`, `siblings`, `spouses`,
  `archives` = éléments « Archives et faits » `{k, t, s, u, conf, img}`), `images` (galerie),
  `photo_proposals`, `corrections`, `trouvailles`. Fonctions Edge `deposer-document` et
  `moissonneuse` (jeton `x-jeton`, jamais écrit dans le dépôt).

## État actuel (résumé ; détail dans `docs/TECHNIQUE.md`)

- Site en ligne, réservé à la famille par un code d'accès (depuis le 12 décembre 2026), non indexé.
- Onglets : Arbre (formes Roue, Arbre, Ancien), Carte (Lieux, Berceaux, Trajets, Origines,
  voyages remarquables), Lignées, Métiers, Récits, Constellation ; envoi de photos sur `/photos`,
  validation sur `/photos/valider`.
- Roue : premier prénom + nom, dates et fonction dans chaque case (sans conjoint) ; une taille de
  texte par cercle ; fratries sous les parents ; implexes avec « Voir l'autre occurrence ».
- Onglet Métiers (18 décembre 2026) : répartition des métiers parmi ceux qui travaillaient, par siècle,
  par branche, femmes, de père en fils, charges.
- Arbre : une branche à la fois (‹ ›) ou tout l'arbre ; Récits : récit au hasard + « Récit suivant » ;
  icône du site = miniature de la roue (15 décembre 2026).
- Fiche : photo de profil et galerie (portraits, documents, lieux), « Archives et faits » avec
  badge de confiance et lien direct vers le document, signalement d'erreur.
- Arbre : 2 919 personnes (18 décembre 2026), aucun lien cassé.

## En cours

- Branche Certain : actes et index Filae largement exploités (XVIIIe-XXe siècles) ; reste listé
  dans `docs/PISTES.md` (« Branche Certain, passe complète sur Filae »).
- Images (plan `docs/PLAN-ARCHIVES.md`) : étapes A et B faites ; moissonneuse de nuit sur tout l'arbre
  depuis le 18 décembre 2026 (2 705 personnes restantes, environ 9 nuits) ; 17 ancêtres directs avec
  portrait (Geneanet, arbre « madrier » d'Eric Lepoutre, à parcourir encore).
- Famille de Dixmude : Westhoek verbeeldt fouillé pour « van Hille », « van Woumen », « Cadock »,
  « Renynghe » et journaux historiques (18 décembre 2026, Chrome de Roman) ; reste à rattacher des maisons
  Cadock et van Renynghe. Détail et méthode dans `docs/PISTES.md`.
- Étape D (test de lecture) : 4 actes sur 10 faits, 4 justes ; reste 6 (Nord, Yvelines). Étape C :
  Mémoire des hommes à refaire (site injoignable le 18 décembre). Détail dans `docs/PISTES.md`.
- Album de famille Certain (16 photos, téléphone de Nils) : à envoyer sur `/photos` ; légendes à
  vérifier (photo 2 très probablement mal légendée).

## Pistes (une ligne chacune ; détail dans `docs/PISTES.md`)

- Angélique Dodet : internement à Saint-Yon (contexte établi le 18 décembre 2026 ; reste le registre
  d'entrées de l'asile), succession de 1883, frères et sœurs possibles.
- Branche Certain : derniers actes à lire, deux dates de mariage à trancher, devenir de
  Jean-Baptiste Alexandre Saint-Requier ; Louis Certain, fermier à Étainhus, et sa veuve
  Suzanne-Angélique Acher (mémoire de 1789-1790) : parenté à chercher.
- Gérard Émile van Hille : commandant du « Pierre Guillaumat », pas encore prouvé ; rien sur sa
  fiche sans l'accord de Nils. Dossier et récit proposé : `docs/recits/gerard-van-hille-pierre-guillaumat.md` ;
  documentaire avec interview de Gérard signalé par Roman, à retrouver (piste : émission télé du 24 janvier 1982).
- Lepoutre : Pierre-François fils (registres militaires), Josse Benjamin (dossier SHD), *Histoire
  de Linselles* (noms restant à regarder).
- Liens directs restant à poser ; méthodes AD76 (IIIF, tables) et Filae notées.
- Doutes de l'arbre : date du mariage de Caroline van Hille (1793 ?), Dillies/Dupret, van Hille cousins, doublon Delebecque, fusions Geneanet,
  date de décès de Théophile Pennehouat.
- Idées peu coûteuses (13 décembre 2026) : scanner les albums, interroger les anciens à Noël,
  photographier les papiers de famille, faire relire l'arbre, écrire au cousin Eric Lepoutre,
  courriels aux AD76.
- Autres : traiter la table `corrections`, envoyer le lien à la famille à Noël, Origines.

## Journal (10 dernières lignes ; tout le journal dans `docs/JOURNAL.md`)

- 2026-12-18, Nils : Angélique Dodet à Saint-Yon, croisement du rapport médical Cortyl (1882-1886, Gallica) et de l'article de Carbonel (*Clio*, 2010) : médecin en chef le Dr Cortyl ; entrée entre fin 1877 et 1883 ; mort à 35 ans rare (7 sur 113 en 1883) ; février 1883, 15 décès (2e mois le plus meurtrier de l'année après mai, et le pire février de 1882-1886), sans épidémie signalée ; profil conforme aux internées du Havre ; diagnostic inconnu, registre d'entrées de l'asile à trouver. Détail dans `docs/PISTES.md`, rien ajouté aux fiches.
- 2026-12-18, Nils : imprimé « Mémoire de Suzanne-Angélique Acher, veuve Certain » (1789-1790) : Louis Certain, fermier du Gal à Étainhus (bail de 1784), mort avant novembre 1789, procès contre son seigneur Gueroux de Touville ; lien avec nos Certain du Havre possible (même génération que Jean-Baptiste François, né en 1743) mais non prouvé ; rien ajouté aux fiches, recherches à faire notées dans `docs/PISTES.md`.
- 2026-12-18, Roman : Gérard van Hille : la vidéo YouTube envoyée par Roman (« PIERRE GUILLAUMAT », chaîne gusgonz2007) est le film de 1977 de la Cinémathèque de Bretagne ; transcription = voix du narrateur seulement, pas d'interview ni de nom de commandant. À regarder pour voir si Gérard apparaît à l'image ; l'interview reste à trouver (piste : télé du 24 janvier 1982). Noté dans `docs/recits/gerard-van-hille-pierre-guillaumat.md`.
- 2026-12-18, Roman : Gérard van Hille : Roman signale un documentaire où Gérard est interviewé sur le « Pierre Guillaumat ». Pas retrouvé en ligne ; trois candidats notés dans `docs/recits/gerard-van-hille-pierre-guillaumat.md` : émission télé du 24 janvier 1982 qui montre longuement le navire (Le Télégramme du 2 février 1982), Radiovision CNDP 1981 « Un pétrolier géant : le Pierre Guillaumat » (RV 258), film de 1977 de la Cinémathèque de Bretagne (n° 4529). Question posée à Roman : titre, chaîne, année.
- 2026-12-18, Roman : Dixmude, suite (Chrome) : carte mortuaire de Sophie Cadock (huit enfants listés sur la fiche de Jean-Baptiste van Hille), Jules van Hille président du comice agricole de Dixmude mort en 1909 (noté avec doute), maisons Cadock et van Renynghe à rattacher (`docs/PISTES.md`). **Gérard Émile van Hille et le « Pierre Guillaumat »** : dossier et proposition de récit prudente dans `docs/recits/gerard-van-hille-pierre-guillaumat.md` (faits sûrs, commandants connus, sources à consulter) ; toujours pas de preuve écrite, rien sur sa fiche ni sur le site sans l'accord de Nils. Gallica bloque les recherches automatiques. 2 919 personnes, aucun lien cassé.
- 2026-12-18, Roman : extension Claude in Chrome installée ; Westhoek verbeeldt fouillé depuis son Chrome (20 fiches « van Hille » Dixmude, archives de la ville) : faits ajoutés à 8 fiches (Pierre Philippe, Jean-Baptiste, Emilia, Caroline, Pauline, Charles Robert père et fils, Louis Joseph Antoine van Woumen), dates de Caroline (1773-1841) et Pauline (1805-1842), mariage de Caroline et Louis Joseph Antoine van Woumen confirmé ; fiches de Louis Jacques et Charles Robert van Woumen (sénateur) créées (règle des fratries) ; 6 portraits en galerie (liens vers les images basse résolution du site, réutilisation permise). 2 919 personnes, aucun lien cassé. Trace : `scripts/archives/2026-12-18-dixmude-westhoek.*`, `…-dixmude-portraits-images.*`.
- 2026-12-18, Roman : moissonneuse de nuit passée à tout l'arbre (accord de Roman ; migration `moisson_tout_arbre`). Famille de Dixmude : Westhoek verbeeldt et historischekranten.be refusent le navigateur de Claude (403) mais s'ouvrent chez Roman ; trouvé à la place trois portraits van Hille vendus chez Coronari (Pierre Jean, Pierre Philippe et Marie-Caroline Cadock, Barbe Cécile Constance) : liens et faits ajoutés (métiers de Pierre Jean et Pierre Philippe, mariage du 20 juin 1719), fiche de Barbe Cécile Constance van Hille créée (règle des fratries), 2 917 personnes, aucun lien cassé. Trace : `scripts/archives/2026-12-18-dixmude-portraits.*`. Doute noté sur le mariage de Caroline van Hille (1793).
- 2026-12-18, Roman : nouvel onglet **Métiers** (`lib/metiers.js`, `components/Metiers.js`) : parmi les 339 personnes qui travaillaient, part de chaque secteur (terre 54 %, commerce 15 %, textile 10 %…), tableau par siècle, branche par branche, place des femmes, transmission de père en fils (80 % restent dans le secteur du père), charges (échevin, bailli…) ; filtres côté, hommes/femmes, ancêtres directs. Supabase branché : lien Léonore de Josse Benjamin corrigé dans la base. Étape D, test de lecture : 4 actes AD76 relus, 4 justes ; corrigés : mère d'Angélique Dodet « Faucheron », déclarant plâtrier ; ajouts au décès d'Euphrosine Certain (`scripts/archives/2026-12-18-test-lecture.*`). Mémoire des hommes et salle virtuelle des Côtes-d'Armor injoignables. Moissonneuse sur tout l'arbre : accord de Roman, mais changement bloqué par le contrôle automatique, à refaire.
- 2026-12-18, Roman : reprise du plan (étape C, Léonore) : la plupart des dossiers Léonore étaient déjà reliés ; lien de Josse Benjamin Lepoutre cassé (`/ui/notice/L1599013`, page vide) remplacé par `/ui/notice/230760` dans `public/data/people.json` ; **correctif Supabase prêt mais pas appliqué** (connecteur Supabase absent de la discussion) : `scripts/archives/2026-12-18-leonore-lien.sql`. Sans résultat dans Léonore : Joseph Bonami Lepoutre, Joseph Henri et Gabriel Certain, Nicolas Jules Cuginaud, Pierre-Édouard Dagoty. Détail dans `docs/PISTES.md`.
- 2026-12-15, Nils : retouches de l'affichage : roue avec une seule taille de texte par cercle (cases étroites ensemble en plus petit), sans conjoint ni prénoms du milieu (« Monique Pennehouat ») ; boutons « Vue globale » et « Recentrer » réduits ; légende renommée « Familles alliées » et repliée au départ ; forme Arbre : une branche à la fois (van Hille d'abord), dézoomée pour tenir, flèches ‹ › et « Voir tout l'arbre » ; carte cadrée sur l'Europe dans Lieux, Berceaux, Trajets et Origines ; Récits : un récit au hasard ouvert à droite et bouton « Récit suivant » ; fiche : plus d'image de lieu en photo de profil, nom de la ville à la place de « Son lieu » ; icône du site = miniature de la roue (raccourcis Safari, écran d'accueil).
