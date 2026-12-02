-- Hula-Lawigan database. Paste this whole file into Supabase > SQL Editor > New query, then press Run.

-- 1. Player profiles (nickname is unique, ignoring capital letters)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 24),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_nickname_key on public.profiles (lower(nickname));
alter table public.profiles enable row level security;
drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles for select using (true);

-- Create a profile automatically when someone signs up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare base text; n text;
begin
  base := left(coalesce(nullif(trim(new.raw_user_meta_data->>'nickname'), ''), 'Player'), 20);
  if char_length(base) < 2 then base := 'Player'; end if;
  n := base;
  while exists (select 1 from public.profiles where lower(nickname) = lower(n)) loop
    n := base || floor(random() * 9000 + 1000)::int;
  end loop;
  insert into public.profiles (id, nickname) values (new.id, n);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Weekly scores: best score per player, per mode, per week (weeks start Monday, Philippine time)
create table if not exists public.scores (
  user_id uuid not null references public.profiles(id) on delete cascade,
  week date not null,
  mode text not null,
  best int not null check (best between 0 and 6000),
  primary key (user_id, week, mode)
);
alter table public.scores enable row level security;
drop policy if exists "scores are public" on public.scores;
create policy "scores are public" on public.scores for select using (true);
-- No insert/update policy: scores can only be written through submit_score() below.

create or replace function public.submit_score(p_mode text, p_score int) returns void
language plpgsql security definer set search_path = public as $$
declare wk date := (date_trunc('week', now() at time zone 'Asia/Manila'))::date;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if p_mode not in ('seal-spotter','capital-quest','region-rush','clue-detective','island-sprint','odd-one-out','geo-facts','true-false','mixed-bag','daily-dare') then
    raise exception 'Unknown mode'; end if;
  if p_score < 0 or p_score > 6000 then raise exception 'Score out of range'; end if;
  insert into public.scores (user_id, week, mode, best) values (auth.uid(), wk, p_mode, p_score)
  on conflict (user_id, week, mode) do update set best = greatest(public.scores.best, excluded.best);
end $$;
revoke execute on function public.submit_score(text, int) from public, anon;
grant execute on function public.submit_score(text, int) to authenticated;

create or replace function public.weekly_ranking() returns table (nickname text, total bigint, modes bigint)
language sql stable security definer set search_path = public as $$
  select p.nickname, sum(s.best)::bigint, count(*)::bigint
  from public.scores s join public.profiles p on p.id = s.user_id
  where s.week = (date_trunc('week', now() at time zone 'Asia/Manila'))::date
  group by p.nickname order by 2 desc, 3 desc limit 50;
$$;
grant execute on function public.weekly_ranking() to anon, authenticated;

-- 3. Community posts: ideas, reviews and stories
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('idea','review','story')),
  title text not null check (char_length(title) between 3 and 80),
  body text not null check (char_length(body) between 3 and 1500),
  province text check (char_length(province) <= 40),
  rating int check (rating between 1 and 5),
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;
drop policy if exists "posts are public" on public.posts;
drop policy if exists "members post as themselves" on public.posts;
drop policy if exists "members delete their own posts" on public.posts;
create policy "posts are public" on public.posts for select using (true);
create policy "members post as themselves" on public.posts for insert to authenticated with check (user_id = auth.uid());
create policy "members delete their own posts" on public.posts for delete to authenticated using (user_id = auth.uid());
