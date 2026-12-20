-- 20 décembre 2026, Roman : lien direct vers l'acte de mariage Certain-Dodet
-- Archives de Paris, 17e arrondissement, mariages 1867, acte n° 532, registre V4E 2049, vue 13 (page de droite).
-- Remplace l'adresse de l'accueil du site par l'image IIIF de l'acte, et ajoute la cote à la source.
-- Rejouable sans effet (ne touche que les éléments qui pointent encore vers l'accueil).
update persons p set archives = (
  select jsonb_agg(
    case when e->>'u' ~ '^https?://(www\.)?archives(departementales76\.net|\.paris\.fr)/?$' and e->>'s' ~ '532'
      then jsonb_set(jsonb_set(e, '{u}', to_jsonb('https://archives.paris.fr/_recherche-images/show/365573/image/242696/13/full/full/0/default.jpg'::text)),
                     '{s}', to_jsonb(case when e->>'s' ~ 'V4E 2049' then e->>'s' else (e->>'s') || ' ; cote V4E 2049, vue 13' end))
      else e end order by o.ord)
  from jsonb_array_elements(p.archives) with ordinality o(e, ord))
where p.id in ('certain_js','dodet_a','dodet_j','faucheron_ac','faucheron_mc','fv_saintrequi1805');

-- Fiche de l'état civil reconstitué de Paris, naissance d'Angélique Désirée Dodet (27 octobre 1847) :
-- fichier alphabétique, cote V3E/N 749, vue 67.
update persons p set archives = (
  select jsonb_agg(
    case when e->>'u' ~ '^https?://(www\.)?archives\.paris\.fr/?$' and e->>'s' ~* 'reconstitu'
      then jsonb_set(jsonb_set(e, '{u}', to_jsonb('https://archives.paris.fr/_recherche-images/show/586429/image/335569/67/full/full/0/default.jpg'::text)),
                     '{s}', to_jsonb(case when e->>'s' ~ 'V3E/N 749' then e->>'s' else (e->>'s') || ' ; cote V3E/N 749, vue 67' end))
      else e end order by o.ord)
  from jsonb_array_elements(p.archives) with ordinality o(e, ord))
where p.id = 'dodet_a';
