-- 24 décembre 2026, Roman : familles Lepoutre et Wibaux de Roubaix (presse et archives de la médiathèque de Roubaix).
-- La base lit le JSON du même nom sur GitHub (à la version du commit). On ajoute seulement ce qui n'y est pas déjà ; rien n'est effacé.
-- 1) select net.http_get('https://raw.githubusercontent.com/Pyroro-cmd/arbre-familial/<commit>/scripts/archives/2026-12-24-roubaix-lepoutre-wibaux.json');
-- 2) vérifier md5(content) dans net._http_response, puis, avec le numéro de la réponse :
with j as (select content::jsonb c from net._http_response where id = :reponse),
nouveaux as (
  select e.k id, jsonb_agg(a order by o) l
  from j, jsonb_each(c->'ajouts') e(k,v), jsonb_array_elements(e.v) with ordinality x(a,o) join persons p on true
  where p.id = e.k and not exists (select 1 from jsonb_array_elements(coalesce(p.archives,'[]')) d where d->>'t' = a->>'t')
  group by e.k),
u as (
  update persons t set
    archives = coalesce(t.archives,'[]') || coalesce((select l from nouveaux n where n.id = t.id),'[]'),
    job = case when c->'champs'->t.id->'job'->>'avant' = coalesce(t.job,'') then c->'champs'->t.id->'job'->>'apres' else t.job end,
    uncertain = case when c->'champs'->t.id->'unc'->>'avant' = coalesce(t.uncertain,'') then c->'champs'->t.id->'unc'->>'apres' else t.uncertain end
  from j where (c->'ajouts') ? t.id or (c->'champs') ? t.id
  returning t.id),
i as (
  insert into images (person_id, path, kind, legende, source, licence, url, conf, details)
  select x->>'person_id', x->>'path', x->>'kind', x->>'legende', x->>'source', x->>'licence', x->>'url', (x->>'conf')::smallint, x->'details'
  from j, jsonb_array_elements(c->'images') x
  where not exists (select 1 from images d where d.person_id = x->>'person_id' and d.path = x->>'path')
  returning id),
n as (
  insert into notices (id, ord, data)
  select (x->>'ord')::int + 1, (x->>'ord')::int, x->'data' from j, jsonb_array_elements(c->'recits') x
  where not exists (select 1 from notices d where d.data->>'t' = x->'data'->>'t')
  returning id)
select (select count(*) from u) fiches, (select count(*) from i) images, (select count(*) from n) recits;
