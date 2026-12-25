-- Aperçus des liens d'« Archives et faits » (demande de Roman, 25 décembre 2026) : une ligne par lien dont l'image est préparée
-- par la fonction « apercus ». Nouvelle table seulement : aucune table existante n'est touchée.
create table if not exists public.apercus (
  cle text primary key,
  u text not null unique,
  etat text not null check (etat in ('ok', 'sans_image', 'erreur')),
  l integer,
  h integer,
  essais integer not null default 0,
  erreur text,
  maj timestamptz not null default now()
);
alter table public.apercus enable row level security;
create policy "apercus lisibles" on public.apercus for select using (true);
grant select on public.apercus to anon, authenticated;
grant all on public.apercus to service_role;

-- Les prochains liens à préparer, seulement sur les sites qui laissent montrer leurs images. Trois essais au plus.
create or replace function public.apercus_suivants(n integer default 10, site text default null)
returns table (u text, essais integer)
language sql stable security definer set search_path = public as $$
  with liens as (
    select distinct a->>'u' as u from persons, jsonb_array_elements(case when jsonb_typeof(archives) = 'array' then archives else '[]'::jsonb end) a where a->>'u' like 'https://%'
  )
  select l.u, coalesce(x.essais, 0) from liens l left join apercus x on x.u = l.u
  where (x.u is null or (x.etat = 'erreur' and x.essais < 3))
    and split_part(l.u, '/', 3) in (
      'www.archivesdepartementales76.net', 'recherche.archives.finistere.fr', 'archives.bordeaux-metropole.fr', 'archives.yonne.fr',
      'archives.haute-saone.fr', 'rechercher.patrimoines-archives.morbihan.fr', 'archives.paris.fr', 'sallevirtuelle.cotesdarmor.fr',
      'fr.wikipedia.org', 'en.wikipedia.org', 'commons.wikimedia.org')
    and l.u <> 'https://en.wikipedia.org/wiki/Pierre_Wibaux'
    and (site is null or split_part(l.u, '/', 3) = site)
  order by l.u limit n
$$;
revoke all on function public.apercus_suivants(integer, text) from public, anon, authenticated;
grant execute on function public.apercus_suivants(integer, text) to service_role;
