-- Perbaikan izin tabel games.
-- Jalankan di Supabase → SQL Editor.
--
-- Konteks: "permission denied for table games" muncul bila role database
-- yang dipakai tidak punya izin (mis. key yang terpasang bukan secret key),
-- atau grant bawaan tidak ada.

alter table public.games enable row level security;

-- Server memakai secret key -> role service_role, yang seharusnya
-- melewati RLS. Grant eksplisit memastikan izinnya ada.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.games to service_role;
grant all on table public.games to postgres;

-- Kalau nanti memakai publishable key dari browser, aktifkan policy ini:
-- (tidak dipakai saat ini karena semua akses lewat server)
-- create policy "games_anon_all" on public.games
--   for all to anon, authenticated using (true) with check (true);

-- Verifikasi:
-- select grantee, privilege_type from information_schema.role_table_grants
--   where table_name = 'games';
