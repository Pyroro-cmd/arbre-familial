-- Code d'accès au site (choix de Nils avec l'accord de Roman, 12 décembre 2026).
-- Le code lui-même n'est jamais dans le dépôt : seul son haché est gardé dans admin_config
-- (clé « acces », comparaison sans tenir compte des majuscules ni des espaces autour).
-- Un secret tiré dans la base (clé « acces_secret ») signe le jeton du témoin (cookie) :
-- jeton = HMAC(secret, 'acces-v1' || haché du code). Changer le code déconnecte donc tout le monde.
insert into public.admin_config (key, hash)
values ('acces_secret', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (key) do nothing;

create or replace function public.acces_jeton(code text)
returns text
language sql
stable
security definer
set search_path to 'public', 'extensions'
as $$
  select encode(hmac('acces-v1' || c.hash, s.hash, 'sha256'), 'hex')
  from public.admin_config c, public.admin_config s
  where c.key = 'acces' and s.key = 'acces_secret'
    and c.hash = crypt(lower(btrim(coalesce(code, ''))), c.hash);
$$;

create or replace function public.acces_ok(jeton text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'extensions'
as $$
  select exists (
    select 1 from public.admin_config c, public.admin_config s
    where c.key = 'acces' and s.key = 'acces_secret'
      and coalesce(jeton, '') = encode(hmac('acces-v1' || c.hash, s.hash, 'sha256'), 'hex')
  );
$$;

revoke all on function public.acces_jeton(text) from public;
revoke all on function public.acces_ok(text) from public;
grant execute on function public.acces_jeton(text) to anon, authenticated, service_role;
grant execute on function public.acces_ok(text) to anon, authenticated, service_role;
