-- 25 décembre 2026, Nils : famille Certain dans les recensements (1841 à 1936). Rien n'est effacé.
-- La base lit le JSON du même nom sur GitHub (à la version du commit).
-- 1) select net.http_get('https://raw.githubusercontent.com/Pyroro-cmd/arbre-familial/<commit>/scripts/archives/2026-12-25-certain-recensements.json');
-- 2) puis, avec le numéro de la réponse :
with j as (select content::jsonb c from net._http_response where id = :reponse),
a as (select key id, value l from j, jsonb_each(c->'ajouts')),
u as (update persons p set archives = coalesce(p.archives,'[]'::jsonb) || coalesce((select jsonb_agg(e) from jsonb_array_elements(a.l) e
   where not exists (select 1 from jsonb_array_elements(coalesce(p.archives,'[]'::jsonb)) x where x->>'u'=e->>'u' and x->>'d'=e->>'d')),'[]'::jsonb),
   job = coalesce((select c->'metiers'->>p.id from j), p.job)
  from a where p.id=a.id returning p.id)
select count(*) from u;
