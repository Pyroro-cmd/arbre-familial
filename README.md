# Carole & Olivier : arbre des familles van Hille et Certain

Site généalogique (Next.js + Supabase, hébergé sur Vercel), refait à partir de l'artefact Claude
« Arbre de Carole van Hille et Olivier Certain ».

## Ce que contient le site
- **Roue** : 2 901 personnes, avec le fil rouge entre la personne choisie et Carole ou Olivier,
  la recherche qui centre la personne trouvée, les couleurs par branche (grand-parent) ou par nom.
- **Carte** : lieux, berceaux des familles, déplacements, lecture chronologique, voyages remarquables.
- **Lignées** : les 7 familles principales et 61 familles alliées, du plus ancien ancêtre à Carole ou Olivier.
- **Récits** : les 73 notices d'historien, avec leur fiabilité.
- **Constellation** : les 165 personnes les plus proches en 3D.
- **Signalements** : chaque fiche permet de proposer une correction (table `corrections` dans Supabase).

## Où sont les données
- Supabase (projet « Arbre Certain van Hille ») : tables `persons`, `places`, `events`, `moves`,
  `notices`, `site_assets`, `corrections`, et le stockage `portraits` pour les photos.
- `public/data/` : copie des mêmes données (secours si Supabase ne répond pas) et géométrie de la roue.
- `archive/artefact-original.zip` : l'artefact d'origine complet, avec ses outils Python.
- `scripts/` : préparation des données depuis l'artefact et chargement dans Supabase.

## Ajouter une photo à une fiche
1. Supabase > Storage > `portraits` : déposer l'image (par exemple `pierre-philippe.jpg`).
2. Copier son URL publique.
3. Supabase > Table Editor > `persons` : coller l'URL dans `photo_url` de la personne.

La photo apparaît sur le site au plus tard 10 minutes après.

## Variables d'environnement (Vercel)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publique « publishable »)
