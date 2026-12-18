-- 18 décembre 2026 (Roman) : corrections du test de lecture (étape D).
update persons set archives = (
  select jsonb_agg(case when e->>'u' like '%5MI2496%' then jsonb_set(e, '{t}', to_jsonb(replace(e->>'t', 'Victoire Pierrette Fauchier (lecture probable)', 'Victoire Pierrette Faucheron'))) else e end order by i)
  from jsonb_array_elements(archives) with ordinality as x(e, i))
where id = 'dodet_a' and archives::text like '%Victoire Pierrette Fauchier (lecture probable)%';
update persons set archives = (
  select jsonb_agg(case when e->>'u' like '%5MI2496%' then jsonb_set(e, '{t}', to_jsonb(replace(e->>'t', 'Décès déclaré par deux employés de l''asile.', 'Décès déclaré par Godebout, 43 ans, employé et domicilié à l''asile, et par Ferdinand Caille, 42 ans, plâtrier, domicilié à Saint-Étienne-du-Rouvray, non parent (relu le 18 décembre 2026).'))) else e end order by i)
  from jsonb_array_elements(archives) with ordinality as x(e, i))
where id = 'dodet_a' and archives::text like '%Décès déclaré par deux employés de l''asile.%';
update persons set archives = (
  select jsonb_agg(case when e->>'u' like '%acaef4b8%' then jsonb_set(e, '{t}', to_jsonb(replace(e->>'t', 'fille de Joseph Certain et de Marie Honorine Saint-Requier.', 'fille de Joseph Certain et de Marie Honorine Saint-Requier. Morte à 5 h du matin chez ses parents, rue Royale au Havre (numéro mal lu) ; son père est alors débitant de boissons (maçon en 1836). Déclaré par deux soldats d''un régiment de ligne en garnison au Havre (relu le 18 décembre 2026).'))) else e end order by i)
  from jsonb_array_elements(archives) with ordinality as x(e, i))
where id = 'certain_euphrosine' and archives::text like '%fille de Joseph Certain et de Marie Honorine Saint-Requier.%';
