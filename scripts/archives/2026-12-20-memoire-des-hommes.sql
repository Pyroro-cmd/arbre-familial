-- 20 décembre 2026, Roman (Chrome) : étape C, Mémoire des hommes (nouvelle adresse www.memoiredeshommes.defense.gouv.fr).
-- Rejouable sans effet : chaque ajout vérifie que l'adresse n'est pas déjà présente.

-- Théophile Pennehouat : fiche « mort pour la France » 14-18
update persons set archives = archives || jsonb_build_array(jsonb_build_object(
  'k','document',
  's','Mémoire des hommes, base des morts pour la France de la Première Guerre mondiale (Service historique de la Défense)',
  't','Fiche « mort pour la France » : sergent au 94e régiment d''infanterie, classe 1914, recrutement de Guingamp (matricule 87), mort le 12 avril 1915 à Vienne-le-Château (La Harazée, Marne), à 20 ans ; décès transcrit à Saint-Nicolas-du-Pélem. La fiche confirme la date du 12 avril ; le registre matricule dit le décès « constaté » le 14.',
  'u','https://www.memoiredeshommes.defense.gouv.fr/fr/ark:/40699/m005239fb3ea6afa',
  'conf',95))
where id='pen_p_sib1' and not archives @> '[{"u":"https://www.memoiredeshommes.defense.gouv.fr/fr/ark:/40699/m005239fb3ea6afa"}]';

-- Dominique van Hille : fiche « mort pour la France » guerre d'Algérie
update persons set archives = archives || jsonb_build_array(jsonb_build_object(
  'k','document',
  's','Mémoire des hommes, base des morts pour la France de la guerre d''Algérie et des combats du Maroc et de la Tunisie (Service historique de la Défense, Caen)',
  't','Fiche « mort pour la France » : second maître fusilier au commando de Montfort (commando marine), mort le 17 avril 1957 à Nemours (Algérie), à 26 ans, au cours d''une « opération de maintien de l''ordre » ; né à Tourcoing le 16 novembre 1930 ; décès transcrit à Remouillé (Loire-Atlantique).',
  'u','https://www.memoiredeshommes.defense.gouv.fr/fr/ark:/40699/m00523ad866bc252',
  'conf',95))
where id='ger_sib2' and not archives @> '[{"u":"https://www.memoiredeshommes.defense.gouv.fr/fr/ark:/40699/m00523ad866bc252"}]';

-- Philippe Bouchard : l'élément « à vérifier » devient un fait (absent de la base)
update persons p set archives = (
  select jsonb_agg(case when e->>'k'='verifier' and e->>'u' ~ 'memoiredeshommes\.sga'
    then jsonb_build_object('k','fait',
      's','Mémoire des hommes, base des morts pour la France de la Première Guerre mondiale (vérifié le 20 décembre 2026)',
      't','Il n''est pas dans la base des morts pour la France 14-18 : aucun Philippe parmi les 269 Bouchard de la base, ni dans le Grand Mémorial. Mort en 1915 à 50 ans, il n''est donc pas compté comme mort à la guerre.',
      'u','https://www.memoiredeshommes.defense.gouv.fr/conflits-et-operations-2/premiere-guerre-mondiale/morts-pour-la-france-de-la-premiere-guerre-mondiale/faire-une-recherche',
      'conf',80)
    else e end order by o.ord)
  from jsonb_array_elements(p.archives) with ordinality o(e,ord))
where p.id='emi_sib1';
