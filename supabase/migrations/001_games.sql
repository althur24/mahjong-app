-- Mahjong Score Tracker — skema database
-- Jalankan seluruh file ini di Supabase → SQL Editor.

create table if not exists public.games (
  id uuid primary key,
  name text not null,
  status text not null check (status in ('active', 'completed')),
  starting_points integer not null check (starting_points > 0),
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists games_updated_at_idx
  on public.games (updated_at desc);

-- RLS aktif tanpa policy: tabel tertutup dari publik.
-- Hanya server (secret key) yang bisa membaca/menulis.
alter table public.games enable row level security;
