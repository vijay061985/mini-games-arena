-- Run in Supabase SQL Editor. Auth accounts are managed by Supabase Auth.
create table if not exists public.player_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 nickname text not null check (char_length(nickname) between 2 and 20),
 avatar text not null default '⭐',
 best_abacus integer not null default 0 check (best_abacus >= 0),
 mini4_wins integer not null default 0 check (mini4_wins >= 0),
 mini4_losses integer not null default 0 check (mini4_losses >= 0),
 mini4_draws integer not null default 0 check (mini4_draws >= 0),
 classic8_wins integer not null default 0 check (classic8_wins >= 0),
 classic8_losses integer not null default 0 check (classic8_losses >= 0),
 classic8_draws integer not null default 0 check (classic8_draws >= 0)
);
alter table public.player_profiles enable row level security;
revoke all on public.player_profiles from anon;
revoke all on public.player_profiles from authenticated;
grant select,insert,update on public.player_profiles to authenticated;
create policy "signed in users can read leaderboard" on public.player_profiles for select to authenticated using (true);
create policy "create own profile" on public.player_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own profile" on public.player_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- Prototype warning: client-controlled wins/scores are not cheat-proof. Use server-verified match results before competitive launch.
