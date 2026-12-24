-- Frères et sœurs qui ont un parent commun mais n'étaient pas reliés entre eux (24 décembre 2026). Ajouts seulement.
with liens as (
  select distinct e.value->>'id' as a, f.value->>'id' as b
  from persons p, jsonb_array_elements(p.children) e, jsonb_array_elements(p.children) f
  where e.value->>'id' <> f.value->>'id'
), manque as (
  select l.a, jsonb_agg(jsonb_build_object('id', l.b, 'n', q.name) order by l.b collate "C") as plus
  from liens l join persons s on s.id = l.a join persons q on q.id = l.b
  where not exists (select 1 from jsonb_array_elements(coalesce(s.siblings, '[]'::jsonb)) x where x->>'id' = l.b)
  group by l.a
)
update persons s set siblings = coalesce(s.siblings, '[]'::jsonb) || m.plus, updated_at = now()
from manque m where s.id = m.a and (select count(*) from manque) = 19
returning s.id, jsonb_array_length(m.plus) as n;
