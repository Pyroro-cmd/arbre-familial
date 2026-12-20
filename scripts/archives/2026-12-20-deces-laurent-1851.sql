-- 20 décembre 2026 (Roman) : décès de Baptiste Charles Laurent, second mari de Marie Catherine Félicienne Charlet
update persons set archives = jsonb_set(coalesce(archives,'[]'::jsonb), '{1,t}', to_jsonb(
  'Second mariage, inconnu de l''arbre : après la mort de Pierre Louis Jollivet (1824), elle a épousé Baptiste Charles Laurent, rentier, né vers 1793 à Nogent-les-Vierges (Oise), de 16 ans son cadet, mort à Conflans le 20 novembre 1851. Encore « veuve Pierre Louis Jollivet » en février 1832 : mariage entre 1832 et 1851, ni à Conflans ni à Andrésy (tables décennales lues). Acte de mariage à chercher.'::text))
where id='fv_charlet0_1';
update persons set archives = coalesce(archives,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
  'k','document',
  't','Acte de décès de son second mari, du 20 novembre 1851 : Baptiste Charles Laurent, rentier, 58 ans, né à Nogent-les-Vierges (arrondissement de Clermont, Oise), mort le jour même à 6 h en son domicile de Conflans, quartier de la Fin d''Oise, « laissant pour veuve Marie Catherine Félicienne Charlet ». Témoins : Pierre Louis Charlet, cultivateur, 49 ans, et Louis Marcelin Jollivet, marchand de vin, 46 ans (son fils à elle), tous deux « amis du défunt ». La table décennale indique le 10 novembre, l''acte dit bien le 20.',
  's','Archives des Yvelines, Conflans-Sainte-Honorine, décès 1851, acte n° 36 (4E 688, vue 183)',
  'u','https://archives.yvelines.fr/_recherche-images/show/946511/image/1449191/182/full/full/0/default.jpg',
  'conf',95))
where id='fv_charlet0_1';
