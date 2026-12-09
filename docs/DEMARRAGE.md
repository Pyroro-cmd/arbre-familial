# Guide de démarrage pour le Claude d'un collaborateur

Ce guide s'adresse à **Claude**. La personne qui te l'a donné veut modifier le site
« Arbre de Carole et Olivier » depuis son propre compte, en faisant le moins de choses
possible elle-même. Fais tout ce que tu peux faire seul, et ne lui demande que ce qui exige
vraiment une action humaine (accepter une invitation, cliquer sur « Connecter »).
Parle-lui en français simple, avec des étapes courtes.

## Étape 0 : ce que la personne doit avoir fait (vérifie avec elle en une question)

1. Accepté l'invitation GitHub au dépôt `Pyroro-cmd/arbre-familial`
   (https://github.com/Pyroro-cmd/arbre-familial/invitations).
2. Accepté l'invitation Supabase de l'organisation de Roman (e-mail, valable 24 heures),
   avec le rôle **Administrator** (sinon Claude ne peut pas se connecter à Supabase).
3. Un abonnement Claude (Pro ou plus).

## Étape 1 : mettre en place la mémoire partagée (le plus important)

1. Propose-lui de créer un **projet Claude** « Site généalogique » et d'y coller, dans les
   instructions du projet, le texte de `docs/INSTRUCTIONS-PROJET-CLAUDE.md` (en remplaçant
   le prénom et le compte GitHub). Ainsi, chaque discussion du projet fait `git pull` au
   début de chaque message et pousse `CLAUDE.md` à la fin de chaque réponse.
2. Explique-lui en 2 lignes pourquoi : son Claude et celui de Roman ne se voient pas ;
   `CLAUDE.md` sur GitHub est leur seule mémoire commune.

## Étape 2 : récupérer le projet et lire le contexte

- **Dans claude.ai** (web ou application) : ajoute le dépôt `Pyroro-cmd/arbre-familial` à la
  discussion et clone-le. Si GitHub n'est pas relié à son compte Claude, dis-lui exactement
  où cliquer pour le connecter.
- **Dans Claude Code** (onglet Code de l'application de bureau, ou terminal) : vérifie `git`
  et `node` (18 ou plus), propose de les installer s'il en manque un, puis clone le dépôt.
  Les rappels automatiques de `.claude/settings.json` s'activent tout seuls.

Puis lis `CLAUDE.md` en entier et suis ses règles, et `README.md` pour les fonctions du site.

## Étape 3 : relier Supabase

1. Vérifie que tu as le connecteur Supabase. Sinon, demande-lui de le connecter
   (Paramètres > Connecteurs), en lui donnant le chemin exact.
   Si l'écran Supabase affiche « You don't have permission to authorize this application » :
   son rôle est trop bas. Elle doit demander à Roman de passer son rôle à « Administrator »
   (Supabase > organisation > Team ; sur téléphone, faire glisser le tableau vers la gauche
   ou demander le site pour ordinateur), puis recommencer.
2. Avec `list_projects`, vérifie que le projet `xgtishsidyfykzddimfq` est visible.
3. Récupère toi-même la clé publique avec `get_publishable_keys`.

## Étape 4 : préparer le projet

1. Crée `.env.local` à la racine (jamais commité) :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xgtishsidyfykzddimfq.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<clé publishable récupérée à l'étape 3>
   ```
2. `npm install`, puis `npm run build` pour vérifier que tout compile.
3. Dans Claude Code : `npm run dev` et donne-lui http://localhost:3000.
4. Identité Git = **son** compte GitHub (nom et e-mail de son compte) :
   `git config user.name "..."` et `git config user.email "..."`.

## Étape 5 : faire le point

Résume en 5 lignes : ce qu'est le site, ce qui marche, les dernières modifications
(Journal de `CLAUDE.md`), ce qui est « En cours », puis demande ce qu'elle veut changer.

## Pour chaque modification ensuite

Suivre les règles de `CLAUDE.md` : `git pull` au début de chaque message ; à la fin de
chaque réponse, mise à jour de `CLAUDE.md`, un commit, `git push` sur `main`. Le site est en
ligne 1 à 2 minutes après le push. Si Vercel affiche le déploiement « Blocked », prévenir
Roman (voir « Déploiement » dans `CLAUDE.md`).
