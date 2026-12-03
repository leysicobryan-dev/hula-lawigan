-- Hula-Lawigan: likes and replies for community posts.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run. Safe to run twice.

-- 1. Likes: one like per player per post
create table if not exists public.post_likes (
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.post_likes enable row level security;
drop policy if exists "likes are public" on public.post_likes;
drop policy if exists "members like as themselves" on public.post_likes;
drop policy if exists "members remove their own likes" on public.post_likes;
create policy "likes are public" on public.post_likes for select using (true);
create policy "members like as themselves" on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "members remove their own likes" on public.post_likes for delete to authenticated using (user_id = auth.uid());

-- 2. Replies to posts
create table if not exists public.post_replies (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists post_replies_post_idx on public.post_replies (post_id, created_at);
alter table public.post_replies enable row level security;
drop policy if exists "replies are public" on public.post_replies;
drop policy if exists "members reply as themselves" on public.post_replies;
drop policy if exists "delete own reply or reply on own post" on public.post_replies;
create policy "replies are public" on public.post_replies for select using (true);
create policy "members reply as themselves" on public.post_replies for insert to authenticated with check (user_id = auth.uid());
-- A reply can be deleted by its author, or by the author of the post it is under
create policy "delete own reply or reply on own post" on public.post_replies for delete to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid()));

grant select on public.post_likes, public.post_replies to anon, authenticated;
grant insert, delete on public.post_likes, public.post_replies to authenticated;

-- Make Supabase notice the new tables right away
notify pgrst, 'reload schema';
