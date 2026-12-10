-- Étape B (10-11 décembre 2026, Roman) : tâche de nuit de la moissonneuse.
-- 1. Extensions pg_cron (tâches programmées) et pg_net (appels web depuis la base).
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- 2. Jeton de la tâche de nuit : tiré au hasard DANS la base, rangé dans le coffre (Vault,
--    « moisson_jeton ») et haché dans admin_config (clé « moisson »). Il ne sort jamais de
--    Supabase. depot_ok accepte désormais le jeton « depot » (appels à la main) ou « moisson ».
do $do$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  if not exists (select 1 from vault.secrets where name = 'moisson_jeton') then
    perform vault.create_secret(t, 'moisson_jeton', 'Jeton de la tâche de nuit (moissonneuse)');
    insert into public.admin_config (key, hash) values ('moisson', extensions.crypt(t, extensions.gen_salt('bf')))
    on conflict (key) do update set hash = excluded.hash;
  end if;
end $do$;

create or replace function public.depot_ok(jeton text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'extensions'
as $$
  select exists (select 1 from public.admin_config where key in ('depot', 'moisson') and hash = crypt(coalesce(jeton, ''), hash));
$$;
revoke all on function public.depot_ok(text) from public, anon, authenticated;
grant execute on function public.depot_ok(text) to service_role;

-- 3. Toutes les 6 minutes entre 1 h et 6 h (heure de Paris en hiver ; 0 h à 4 h 59 UTC),
--    6 personnes par passage. gen_max = 6 : lignée directe jusqu'à la 6e génération seulement,
--    tant que Roman n'a pas validé le lancement sur tout l'arbre (retirer gen_max alors).
select cron.schedule(
  'moissonneuse-nuit',
  '*/6 0-4 * * *',
  $$
  select net.http_post(
    url := 'https://xgtishsidyfykzddimfq.supabase.co/functions/v1/moissonneuse',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-region', 'eu-west-3',
      'x-jeton', (select decrypted_secret from vault.decrypted_secrets where name = 'moisson_jeton')
    ),
    body := '{"n": 6, "gen_max": 6}'::jsonb,
    timeout_milliseconds := 140000
  );
  $$
);
