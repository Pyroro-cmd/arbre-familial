-- 23 décembre 2026, Nils : foyer Certain-Dodet au recensement du Havre de 1881 (6 M 301, vue 203)
update persons set archives = coalesce(archives,'[]'::jsonb) || jsonb_build_array(jsonb_build_object(
 'k','document',
 's','Archives de la Seine-Maritime, recensement du Havre de 1881, canton sud, quartier de l''Arsenal, 6 M 301, vue 203 (ménage 673), lu le 23 décembre 2026',
 't','Au recensement de décembre 1881, le foyer habite 40 rue d''Albanie, au Havre : Joseph Désiré Certain, 48 ans, et Angélique Désirée Dodet, 34 ans, tous deux marchands de fruits ; leurs enfants Joseph Henri (11 ans) et Marie Joséphine (âge peu lisible, 5 ou 6 ans) ; et la mère de Joseph Désiré, Honorine Saint-Requier, veuve Certain, marchande de marée. Les âges sont ceux du registre, parfois plus élevés d''un an ou deux que les âges réels.',
 'u','https://www.archivesdepartementales76.net/ark:/50278/b1b341fe115ad2dfd213c753fef1b697/dao/0/203',
 'conf',95))
where id in ('certain_js','dodet_a','fv_saintrequi1805','certain_jh','certain_ms')
 and not coalesce(archives,'[]'::jsonb)::text like '%6 M 301%';
