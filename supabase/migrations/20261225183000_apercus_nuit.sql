-- Aperçus des liens : les liens jamais essayés d'abord, et une tâche chaque nuit (5 h, heure universelle, après la moissonneuse) pour les nouveaux.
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
    -- photo à la licence douteuse ; planche d'anatomie, trop rude en vignette
    and l.u not in ('https://en.wikipedia.org/wiki/Pierre_Wibaux', 'https://en.wikipedia.org/wiki/Jacques_Gautier_d%27Agoty')
    and (site is null or split_part(l.u, '/', 3) = site)
  order by (x.u is not null), l.u limit n
$$;
revoke all on function public.apercus_suivants(integer, text) from public, anon, authenticated;
grant execute on function public.apercus_suivants(integer, text) to service_role;

select cron.schedule('apercus-nuit', '*/10 5 * * *', $$
  select net.http_post(
    url := 'https://xgtishsidyfykzddimfq.supabase.co/functions/v1/apercus',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-region', 'eu-west-3',
      'x-jeton', (select decrypted_secret from vault.decrypted_secrets where name = 'moisson_jeton')),
    body := '{"n": 15}'::jsonb,
    timeout_milliseconds := 145000)
$$);
