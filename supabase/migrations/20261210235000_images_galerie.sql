-- Étape B du plan archives (10 décembre 2026, Roman) : galerie d'images par personne, état de
-- la moissonneuse et ordre de passage. Aucune table existante n'est modifiée.

-- Une ligne par image d'une personne. Les fichiers sont dans le compartiment public « documents » ;
-- une même image (église, village) peut servir à plusieurs personnes (même chemin, plusieurs lignes).
create table if not exists public.images (
  id bigint generated always as identity primary key,
  person_id text not null,
  path text not null,
  kind text not null check (kind in ('photo', 'portrait', 'document', 'signature', 'lieu', 'metier')),
  legende text,
  source text not null,
  licence text,
  url text,
  conf smallint not null default 50 check (conf between 0 and 100),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (person_id, path)
);
create index if not exists images_person_idx on public.images (person_id);
alter table public.images enable row level security;
drop policy if exists "images lisibles par tous" on public.images;
create policy "images lisibles par tous" on public.images for select using (true);

-- Personnes déjà passées dans la moissonneuse (pour ne pas les refaire chaque nuit).
create table if not exists public.moisson_etat (
  person_id text primary key,
  fait_le timestamptz not null default now(),
  trouve integer not null default 0,
  notes jsonb not null default '{}'::jsonb
);
alter table public.moisson_etat enable row level security;
drop policy if exists "moisson lisible par tous" on public.moisson_etat;
create policy "moisson lisible par tous" on public.moisson_etat for select using (true);

-- Prochaines personnes à traiter : lignée directe proche (générations 0 à 6) d'abord, puis
-- les personnes avec des faits marquants, puis les autres ; génération par génération.
-- Personnes peut-être vivantes exclues (sans décès et nées après 1925, ou sans aucune date
-- dans les deux premières générations).
create or replace function public.moisson_suivants(n integer default 5, gen_max integer default null)
returns table (id text)
language sql
stable
security definer
set search_path to 'public'
as $$
  with nids as (
    select distinct jsonb_array_elements_text(coalesce(data -> 'ids', '[]'::jsonb)) as id from public.notices
  ), p as (
    select p.id, p.gen, p.direct,
           (substring(p.birth from '(\d{4})'))::int as ne,
           nullif(trim(coalesce(p.death, '')), '') as mort,
           (jsonb_array_length(coalesce(p.archives, '[]'::jsonb)) > 0
             or jsonb_array_length(coalesce(p.decorations, '[]'::jsonb)) > 0
             or coalesce(p.anecdote, '') <> ''
             or p.id in (select id from nids)) as faits
    from public.persons p
  )
  select p.id from p
  where not exists (select 1 from public.moisson_etat m where m.person_id = p.id)
    and not (p.mort is null and (coalesce(p.ne, 0) > 1925 or (p.ne is null and p.gen <= 2)))
    and (gen_max is null or (p.direct and p.gen <= gen_max))
  order by case when p.direct and p.gen <= 6 then 0 when p.faits then 1 else 2 end, p.gen, p.id
  limit n;
$$;
revoke all on function public.moisson_suivants(integer, integer) from public, anon, authenticated;
grant execute on function public.moisson_suivants(integer, integer) to service_role;

-- « Ce n'est pas la bonne personne » pour une image de la galerie (code admin). L'image
-- retirée est notée dans « trouvailles ».
create or replace function public.retirer_image(code text, image_id bigint)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  im public.images;
begin
  if not public.admin_ok(code) then raise exception 'Code incorrect'; end if;
  delete from public.images where id = image_id returning * into im;
  if im.id is null then raise exception 'Image introuvable'; end if;
  insert into public.trouvailles (person_id, source, kind, titre, texte, url, img, conf, statut, details)
  values (im.person_id, im.source, im.kind, null, im.legende, im.url, im.path, im.conf, 'retirée',
          jsonb_build_object('image', to_jsonb(im)));
  return 'retirée';
end $$;
revoke all on function public.retirer_image(text, bigint) from public;
grant execute on function public.retirer_image(text, bigint) to anon, authenticated;
