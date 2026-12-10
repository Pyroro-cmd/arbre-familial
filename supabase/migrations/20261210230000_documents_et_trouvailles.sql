-- Étape A du plan archives (docs/PLAN-ARCHIVES.md), 10 décembre 2026 (Roman).
-- Nouvelle table « trouvailles » (journal de tout ce que la moissonneuse ajoute ou que l'on
-- retire), compartiment public « documents » pour les images d'archives, et fonction
-- « retirer_archive » (code admin) pour le bouton « Ce n'est pas la bonne personne ».
-- Aucune table existante n'est modifiée dans sa structure.

create table if not exists public.trouvailles (
  id bigint generated always as identity primary key,
  person_id text not null,
  source text not null,
  kind text not null default 'document',
  titre text,
  texte text,
  url text,
  img text,
  conf smallint not null default 50 check (conf between 0 and 100),
  statut text not null default 'ajoutée' check (statut in ('ajoutée', 'retirée')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists trouvailles_person_idx on public.trouvailles (person_id);
alter table public.trouvailles enable row level security;
drop policy if exists "trouvailles lisibles par tous" on public.trouvailles;
create policy "trouvailles lisibles par tous" on public.trouvailles for select using (true);
-- Pas de politique d'écriture : seules la fonction d'envoi (clé serveur) et retirer_archive écrivent.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Retire un élément « Archives et faits » d'une fiche (position dans la liste + début du texte
-- pour être sûr de retirer le bon). L'élément retiré est gardé dans « trouvailles ».
create or replace function public.retirer_archive(code text, personne text, rang integer, texte text)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  arc jsonb;
  el jsonb;
begin
  if not public.admin_ok(code) then raise exception 'Code incorrect'; end if;
  select archives into arc from public.persons where id = personne for update;
  if arc is null or rang < 0 or rang >= jsonb_array_length(arc) then
    raise exception 'Élément introuvable';
  end if;
  el := arc -> rang;
  if coalesce(el ->> 't', '') <> coalesce(texte, '') then
    raise exception 'La fiche a changé, rechargez la page';
  end if;
  update public.persons set archives = arc - rang, updated_at = now() where id = personne;
  insert into public.trouvailles (person_id, source, kind, titre, texte, url, img, conf, statut, details)
  values (personne, coalesce(el ->> 's', ''), coalesce(el ->> 'k', 'fait'), null, el ->> 't', el ->> 'u',
          el ->> 'img', coalesce((el ->> 'conf')::smallint, 50), 'retirée', jsonb_build_object('element', el));
  return 'retiré';
end $$;
revoke all on function public.retirer_archive(text, text, integer, text) from public;
grant execute on function public.retirer_archive(text, text, integer, text) to anon, authenticated;
