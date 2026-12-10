-- Jeton de la fonction « deposer-document » : gardé haché dans admin_config (clé « depot »),
-- comme le code admin des photos. La valeur n'est jamais dans le dépôt.
create or replace function public.depot_ok(jeton text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'extensions'
as $$
  select exists (select 1 from public.admin_config where key = 'depot' and hash = crypt(coalesce(jeton, ''), hash));
$$;
revoke all on function public.depot_ok(text) from public, anon, authenticated;
grant execute on function public.depot_ok(text) to service_role;
