-- À coller dans Supabase → SQL Editor → New query → Run (une seule fois)
create table if not exists public.stats_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  vid text, sid text, pid text,
  type text not null check (type in ('pageview','leave','click')),
  path text, title text, label text, href text,
  ref text, utm text,
  country text, cc text, city text,
  device text, os text, browser text, lang text, screen text,
  duration int, scroll int
);
create index if not exists stats_events_created_at_idx on public.stats_events (created_at desc);

alter table public.stats_events enable row level security;

-- Les visiteurs peuvent seulement AJOUTER une ligne (jamais lire, modifier ni supprimer)
drop policy if exists "visiteurs ajoutent" on public.stats_events;
create policy "visiteurs ajoutent" on public.stats_events
  for insert to anon
  with check (char_length(coalesce(label,'')) <= 300 and char_length(coalesce(title,'')) <= 300
              and char_length(coalesce(href,'')) <= 300 and char_length(coalesce(path,'')) <= 200);

-- Seule l'administratrice (votre e-mail) peut lire les statistiques
drop policy if exists "admin lit" on public.stats_events;
create policy "admin lit" on public.stats_events
  for select to authenticated
  using ((auth.jwt() ->> 'email') = 'yasmineboumaiza92@gmail.com');

-- (Optionnel) l'administratrice peut supprimer des lignes
drop policy if exists "admin supprime" on public.stats_events;
create policy "admin supprime" on public.stats_events
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'yasmineboumaiza92@gmail.com');

grant insert on public.stats_events to anon;
grant select, delete on public.stats_events to authenticated;
