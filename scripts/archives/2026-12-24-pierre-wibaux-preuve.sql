-- 24 décembre 2026, Roman : Pierre Wibaux est bien le fils d'Achille (Journal de Roubaix, 10 décembre 1904).
-- Même méthode : net.http_get du JSON du même nom à la version du commit, contrôle du md5, puis :
with j as (select content::jsonb c from net._http_response where id = :reponse),
u as (update persons t set archives = t.archives || (c->'ajouts'->t.id) from j where (c->'ajouts') ? t.id
  and not exists (select 1 from jsonb_array_elements(t.archives) d where d->>'t' = c->'ajouts'->t.id->0->>'t') returning t.id),
n as (update notices t set data = t.data || (c->'recits_modifies'->(t.data->>'t')->'apres') from j where (c->'recits_modifies') ? (t.data->>'t') returning t.id)
select (select count(*) from u) fiches, (select count(*) from n) recits;
