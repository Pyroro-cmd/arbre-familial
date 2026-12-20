-- 20 décembre 2026 (Roman) : acte de naissance de Jeanne Wibaux (Roubaix, 1854)
update persons set archives = coalesce(archives,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
  'k','document',
  't','Acte de naissance du 10 mai 1854 à 15 h : née la veille, 9 mai, à 18 h, rue de la Fosse-aux-Chênes à Roubaix, fille de Bonami Joseph Wibaux, 30 ans, filateur et fabricant, et de Victorine Angélique Joséphine Bulteau, 33 ans, fabricante. Prénoms donnés : Jeanne Théodosie Florentine Marie Joseph. Témoins : Louis Désiré Joseph Montaigne, 68 ans, propriétaire à Roubaix, « cousin de l''enfant », et Théodore Louis Joseph Wibaux, 34 ans, professeur à l''institution de Marcq-en-Barœul, son oncle paternel (lu le 20 décembre 2026).',
  's','Archives du Nord, Roubaix, naissances 1854, acte n° 615 (5 Mi 047 R 026, vue 179)',
  'u','https://archivesdepartementales.lenord.fr/ark:/33518/bkdtgph40m5c/ccf1b1fc-a03f-436f-a2fa-1dab7a9caa86',
  'conf',95))
where id='wibaux_j';
update persons set archives = coalesce(archives,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
  'k','fait',
  't','En mai 1854, « Théodore Louis Joseph Wibaux », 34 ans, professeur à l''institution de Marcq-en-Barœul, est témoin à la naissance de sa nièce Jeanne Wibaux à Roubaix.',
  's','Archives du Nord, Roubaix, naissances 1854, acte n° 615 (5 Mi 047 R 026, vue 179)',
  'u','https://archivesdepartementales.lenord.fr/ark:/33518/bkdtgph40m5c/ccf1b1fc-a03f-436f-a2fa-1dab7a9caa86',
  'conf',90))
where id='wibb_sib2';
