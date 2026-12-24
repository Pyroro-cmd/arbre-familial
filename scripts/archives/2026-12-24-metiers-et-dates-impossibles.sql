-- 24 décembre 2026, Roman : métiers remis dans « job », doutes sur des dates impossibles (persons.uncertain).
-- La base lit le JSON du même nom sur GitHub (à la version du commit), puis met à jour les fiches, seulement si l'ancien texte n'a pas changé.
-- 1) select net.http_get('https://raw.githubusercontent.com/Pyroro-cmd/arbre-familial/<commit>/scripts/archives/2026-12-24-metiers-et-dates-impossibles.json');
-- 2) vérifier md5(content) dans net._http_response, puis, avec le numéro de la réponse :
with j as (select content::jsonb c from net._http_response where id = :reponse),
u as (
  update persons t set
    job = case when v ? 'job' and coalesce(t.job,'') = v->'job'->>'avant' then v->'job'->>'apres' else t.job end,
    uncertain = case when v ? 'unc' and coalesce(t.uncertain,'') = v->'unc'->>'avant' then v->'unc'->>'apres' else t.uncertain end,
    note = case when v ? 'note' and coalesce(t.note,'') = v->'note'->>'avant' then v->'note'->>'apres' else t.note end
  from j, jsonb_each(c->'persons') e(k,v) where t.id = e.k
  returning (not v ? 'job' or t.job = v->'job'->>'apres') and (not v ? 'unc' or t.uncertain = v->'unc'->>'apres') and (not v ? 'note' or t.note = v->'note'->>'apres') ok)
select count(*) fiches, count(*) filter (where ok) justes from u;
