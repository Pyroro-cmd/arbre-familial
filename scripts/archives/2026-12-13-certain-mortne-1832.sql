begin;
update persons set children=(select coalesce(jsonb_agg(e order by o),'[]'::jsonb) from jsonb_array_elements(children) with ordinality x(e,o) where e->>'id'<>'certain_mortne1832'), updated_at=now() where children::text like '%certain_mortne1832%';
update persons set siblings=(select coalesce(jsonb_agg(e order by o),'[]'::jsonb) from jsonb_array_elements(siblings) with ordinality x(e,o) where e->>'id'<>'certain_mortne1832'), updated_at=now() where siblings::text like '%certain_mortne1832%';
update persons set archives=coalesce(archives,'[]'::jsonb)||'[{"k": "fait", "t": "Un fils mort-né, sans prénom, le 18 janvier 1832 à Sainte-Adresse ; acte n° 2 du même jour, déclaré par son grand-père Jean-Baptiste François Certain. Le père est alors ouvrier maçon, la mère a 26 ans.", "s": "Archives de Seine-Maritime, état civil de Sainte-Adresse, décès 1832, acte n° 2", "u": "https://www.archivesdepartementales76.net/ark:/50278/d24fd1c267c166a9f766f157fe4db4f5/dao/0/31", "conf": 90}]'::jsonb, updated_at=now() where id='fv_certain1799';
delete from persons where id='certain_mortne1832';
commit;
