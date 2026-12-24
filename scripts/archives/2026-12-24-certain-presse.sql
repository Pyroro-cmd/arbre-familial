-- 24 décembre 2026, Roman : côté Certain dans la presse ancienne, film de Gérard van Hille daté.
-- La base lit le JSON du même nom sur GitHub (à la version du commit), puis met à jour les fiches et les récits.
-- 1) select net.http_get('https://raw.githubusercontent.com/Pyroro-cmd/arbre-familial/<commit>/scripts/archives/2026-12-24-certain-presse.json');
-- 2) vérifier md5(content) dans net._http_response, puis, avec le numéro de la réponse :
with j as (select content::jsonb c from net._http_response where id = :reponse),
u as (
  update persons t set note=v->>'note', uncertain=v->>'unc', archives=v->'arc'
  from j, jsonb_each(c->'persons') e(k,v) where t.id=e.k returning t.id),
nu as (
  update notices t set data=e->'data'
  from j, jsonb_array_elements(c->'notices') e where t.ord=(e->>'ord')::int returning t.ord),
ni as (
  insert into notices (id,ord,data)
  select (e->>'ord')::int+1,(e->>'ord')::int,e->'data' from j, jsonb_array_elements(c->'notices') e
  where not exists (select 1 from notices x where x.ord=(e->>'ord')::int) returning ord)
select (select count(*) from u) fiches, (select count(*) from nu) recits_changes, (select count(*) from ni) recits_ajoutes;
