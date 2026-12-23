-- Souvenirs de famille sur les fiches (proposition P7, accord de Roman, 23 décembre 2026) :
-- un texte, une voix enregistrée ou un document importé.
-- Nouvelle table : aucune table existante n'est modifiée.
--
-- Protection : la table n'a aucune règle d'accès, donc personne ne la lit ni n'y écrit directement avec la
-- clé publique. Tout passe par des fonctions qui vérifient le jeton du code d'accès (acces_ok) ou le code de
-- validation (admin_ok). Un souvenir n'est montré qu'une fois validé.
-- Fichiers : compartiment « souvenirs », adresses impossibles à deviner et jamais listées. On ne peut déposer
-- un fichier qu'à l'adresse exacte réservée par souvenir_creer, pendant 3 heures.

create table if not exists public.souvenirs (
  id uuid primary key default gen_random_uuid(),
  person_id text not null,
  kind text not null check (kind in ('texte', 'voix', 'document')),
  titre text,
  texte text,
  path text,
  fichier text,
  mime text,
  duree integer,
  author text,
  status text not null default 'en attente' check (status in ('envoi', 'en attente', 'validé', 'refusé')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index if not exists souvenirs_person_idx on public.souvenirs (person_id) where status = 'validé';
alter table public.souvenirs enable row level security;
revoke all on public.souvenirs from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('souvenirs', 'souvenirs', true, 26214400, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf', 'text/plain', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.oasis.opendocument.text',
  'audio/webm', 'audio/mp4', 'audio/x-m4a', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/aac'])
on conflict (id) do nothing;

-- Crée un souvenir. Sans fichier, il attend tout de suite la validation ; avec un fichier, la fonction
-- réserve son adresse (chemin) et il attend le dépôt.
create or replace function public.souvenir_creer(
  jeton text, personne text, genre text, titre text default null, texte text default null, auteur text default null,
  fichier text default null, type_mime text default null, duree integer default null)
returns table (id uuid, chemin text)
language plpgsql
volatile
security definer
set search_path to 'public'
as $$
declare
  nid uuid := gen_random_uuid();
  ext text := lower(substring(coalesce(fichier, '') from '\.([A-Za-z0-9]{1,5})$'));
  ch text;
begin
  if not public.acces_ok(jeton) then raise exception 'Accès refusé'; end if;
  if not exists (select 1 from public.persons p where p.id = personne) then raise exception 'Personne inconnue'; end if;
  if genre not in ('texte', 'voix', 'document') then raise exception 'Type inconnu'; end if;
  if genre = 'texte' and length(btrim(coalesce(texte, ''))) < 3 then raise exception 'Souvenir vide'; end if;
  if genre <> 'texte' and coalesce(btrim(fichier), '') = '' then raise exception 'Fichier manquant'; end if;
  if (select count(*) from public.souvenirs s where s.status in ('envoi', 'en attente') and s.created_at > now() - interval '1 day') >= 300
    then raise exception 'Trop d''envois aujourd''hui'; end if;
  if genre <> 'texte' then ch := nid::text || '/souvenir' || coalesce('.' || ext, ''); end if;
  insert into public.souvenirs (id, person_id, kind, titre, texte, path, fichier, mime, duree, author, status)
  values (nid, personne, genre, nullif(left(btrim(titre), 200), ''), nullif(left(btrim(texte), 20000), ''), ch,
    nullif(left(btrim(fichier), 200), ''), left(type_mime, 120), duree, nullif(left(btrim(auteur), 120), ''),
    case when genre = 'texte' then 'en attente' else 'envoi' end);
  return query select nid, ch;
end $$;

-- Le fichier est arrivé : le souvenir passe en attente de validation.
create or replace function public.souvenir_confirmer(jeton text, souvenir uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path to 'public'
as $$
begin
  if not public.acces_ok(jeton) then raise exception 'Accès refusé'; end if;
  update public.souvenirs s set status = 'en attente'
  where s.id = souvenir and s.status = 'envoi'
    and exists (select 1 from storage.objects o where o.bucket_id = 'souvenirs' and o.name = s.path);
  return found;
end $$;

-- Souvenirs validés d'une personne.
create or replace function public.souvenirs_de(jeton text, personne text)
returns table (id uuid, kind text, titre text, texte text, path text, fichier text, mime text, duree integer, author text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path to 'public'
as $$
begin
  if not public.acces_ok(jeton) then raise exception 'Accès refusé'; end if;
  return query select s.id, s.kind, s.titre, s.texte, s.path, s.fichier, s.mime, s.duree, s.author, s.created_at
    from public.souvenirs s where s.person_id = personne and s.status = 'validé' order by s.created_at;
end $$;

-- Validation, avec le code de l'administrateur (le même que pour les photos).
create or replace function public.souvenirs_en_attente(code text)
returns table (id uuid, person_id text, person_name text, kind text, titre text, texte text, path text, fichier text, mime text, duree integer, author text, created_at timestamptz)
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not public.admin_ok(code) then raise exception 'Code incorrect'; end if;
  return query select s.id, s.person_id, p.name, s.kind, s.titre, s.texte, s.path, s.fichier, s.mime, s.duree, s.author, s.created_at
    from public.souvenirs s left join public.persons p on p.id = s.person_id
    where s.status = 'en attente' order by s.created_at;
end $$;

-- Valide ou refuse ; un souvenir déjà validé peut être retiré (« refusé »). Rien n'est effacé.
create or replace function public.moderer_souvenir(code text, souvenir uuid, decision text)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not public.admin_ok(code) then raise exception 'Code incorrect'; end if;
  if decision not in ('validé', 'refusé') then raise exception 'Décision inconnue'; end if;
  update public.souvenirs s set status = decision, decided_at = now()
  where s.id = souvenir and (s.status = 'en attente' or (s.status = 'validé' and decision = 'refusé'));
  if not found then raise exception 'Souvenir introuvable ou déjà traité'; end if;
  return decision;
end $$;

-- Règle de dépôt : seulement à une adresse réservée depuis moins de 3 heures.
create or replace function public.depot_souvenir_ok(chemin text)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select exists (select 1 from public.souvenirs s where s.path = chemin and s.status = 'envoi' and s.created_at > now() - interval '3 hours');
$$;

create policy "souvenirs envoi" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'souvenirs' and public.depot_souvenir_ok(name));

revoke all on function public.souvenir_creer(text, text, text, text, text, text, text, text, integer) from public;
revoke all on function public.souvenir_confirmer(text, uuid) from public;
revoke all on function public.souvenirs_de(text, text) from public;
revoke all on function public.souvenirs_en_attente(text) from public;
revoke all on function public.moderer_souvenir(text, uuid, text) from public;
revoke all on function public.depot_souvenir_ok(text) from public;
grant execute on function public.souvenir_creer(text, text, text, text, text, text, text, text, integer) to anon, authenticated, service_role;
grant execute on function public.souvenir_confirmer(text, uuid) to anon, authenticated, service_role;
grant execute on function public.souvenirs_de(text, text) to anon, authenticated, service_role;
grant execute on function public.souvenirs_en_attente(text) to anon, authenticated, service_role;
grant execute on function public.moderer_souvenir(text, uuid, text) to anon, authenticated, service_role;
grant execute on function public.depot_souvenir_ok(text) to anon, authenticated, service_role;
