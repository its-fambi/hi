-- Closet Roulette schema. Paste into Supabase Dashboard > SQL Editor > Run (safe to run on a fresh project).

-- ============ TABLES ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  avatar_url text,
  points int not null default 0,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('tops','bottoms','shoes','accessories')),
  colors text[] not null default '{}',
  style_tags text[] not null default '{}',
  image_path text,
  is_favorite boolean not null default false,
  times_worn int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.clothing_items(user_id);

create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  item_ids uuid[] not null,
  occasion text,
  created_at timestamptz not null default now()
);
create index on public.outfits(user_id);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  description text,
  mode text not null check (mode in ('battle','group')),
  rule text,
  invite_code text not null unique,
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now()
);

create table public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  items jsonb not null,            -- snapshot: [{name, category, colors, image_path}]
  caption text,
  created_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  voter_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (submission_id, voter_id)
);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

-- ============ HELPER FUNCTIONS (security definer avoids RLS recursion) ============
create or replace function public.is_challenge_member(cid uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.challenge_members where challenge_id = cid and user_id = auth.uid());
$$;

create or replace function public.challenge_is_open(cid uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.challenges where id = cid and status = 'open');
$$;

create or replace function public.submission_challenge(sid uuid) returns uuid
language sql security definer stable set search_path = public as $$
  select challenge_id from public.submissions where id = sid;
$$;

create or replace function public.submission_owner(sid uuid) returns uuid
language sql security definer stable set search_path = public as $$
  select user_id from public.submissions where id = sid;
$$;

-- ============ TRIGGERS ============
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare uname text;
begin
  uname := coalesce(nullif(new.raw_user_meta_data->>'username', ''), 'user_' || substr(new.id::text, 1, 8));
  begin
    insert into public.profiles (id, username) values (new.id, uname);
  exception when unique_violation or check_violation then
    insert into public.profiles (id, username) values (new.id, 'user_' || substr(new.id::text, 1, 8));
  end;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Points: +5 for submitting, +10 per vote received. Clients cannot write points directly.
create or replace function public.award_submission_points() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set points = points + 5 where id = new.user_id;
  return new;
end $$;
create trigger on_submission_created after insert on public.submissions
  for each row execute function public.award_submission_points();

create or replace function public.award_vote_points() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set points = points + 10 where id = public.submission_owner(new.submission_id);
  return new;
end $$;
create trigger on_vote_created after insert on public.votes
  for each row execute function public.award_vote_points();

create or replace function public.revoke_vote_points() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set points = greatest(points - 10, 0) where id = public.submission_owner(old.submission_id);
  return old;
end $$;
create trigger on_vote_deleted after delete on public.votes
  for each row execute function public.revoke_vote_points();

-- Join by invite code (the only way to become a member of someone else's challenge)
create or replace function public.join_challenge(code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid; st text;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select id, status into cid, st from public.challenges where invite_code = upper(trim(code));
  if cid is null then raise exception 'Invalid invite code'; end if;
  if st = 'closed' then raise exception 'This challenge is closed'; end if;
  insert into public.challenge_members (challenge_id, user_id) values (cid, auth.uid()) on conflict do nothing;
  return cid;
end $$;

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles enable row level security;
alter table public.clothing_items enable row level security;
alter table public.outfits enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;
alter table public.submissions enable row level security;
alter table public.votes enable row level security;
alter table public.friendships enable row level security;

-- profiles: any signed-in user can read (username/avatar/points only; no private data lives here)
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (username, avatar_url) on public.profiles to authenticated;   -- points are server-controlled

-- wardrobe is strictly private
create policy "closet own" on public.clothing_items for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "outfits own" on public.outfits for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- challenges
create policy "challenges read" on public.challenges for select to authenticated using (creator_id = auth.uid() or public.is_challenge_member(id));
create policy "challenges create" on public.challenges for insert to authenticated with check (creator_id = auth.uid());
create policy "challenges update creator" on public.challenges for update to authenticated using (creator_id = auth.uid()) with check (creator_id = auth.uid());
create policy "challenges delete creator" on public.challenges for delete to authenticated using (creator_id = auth.uid());

create policy "members read" on public.challenge_members for select to authenticated using (public.is_challenge_member(challenge_id));
create policy "members creator joins self" on public.challenge_members for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.challenges c where c.id = challenge_id and c.creator_id = auth.uid()));
create policy "members leave" on public.challenge_members for delete to authenticated using (user_id = auth.uid());

create policy "submissions read" on public.submissions for select to authenticated using (public.is_challenge_member(challenge_id));
create policy "submissions insert" on public.submissions for insert to authenticated
  with check (user_id = auth.uid() and public.is_challenge_member(challenge_id) and public.challenge_is_open(challenge_id));
create policy "submissions delete own" on public.submissions for delete to authenticated using (user_id = auth.uid());

create policy "votes read" on public.votes for select to authenticated using (public.is_challenge_member(public.submission_challenge(submission_id)));
create policy "votes insert" on public.votes for insert to authenticated
  with check (
    voter_id = auth.uid()
    and public.is_challenge_member(public.submission_challenge(submission_id))
    and public.challenge_is_open(public.submission_challenge(submission_id))
    and public.submission_owner(submission_id) <> auth.uid()
  );
create policy "votes delete own" on public.votes for delete to authenticated
  using (voter_id = auth.uid() and public.challenge_is_open(public.submission_challenge(submission_id)));

create policy "friends read" on public.friendships for select to authenticated using (requester_id = auth.uid() or addressee_id = auth.uid());
create policy "friends request" on public.friendships for insert to authenticated with check (requester_id = auth.uid() and status = 'pending');
create policy "friends accept" on public.friendships for update to authenticated using (addressee_id = auth.uid()) with check (addressee_id = auth.uid());
create policy "friends delete" on public.friendships for delete to authenticated using (requester_id = auth.uid() or addressee_id = auth.uid());

-- ============ STORAGE ============
insert into storage.buckets (id, name, public) values ('clothes', 'clothes', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;

-- clothes: private. Owner has full access; challenge members may read ONLY photos used in a submission they can see.
create policy "clothes owner all" on storage.objects for all to authenticated
  using (bucket_id = 'clothes' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'clothes' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "clothes shared via challenge" on storage.objects for select to authenticated
  using (
    bucket_id = 'clothes' and exists (
      select 1 from public.submissions s
      where public.is_challenge_member(s.challenge_id)
        and s.items @> jsonb_build_array(jsonb_build_object('image_path', name))
    )
  );

-- avatars: public read, owner write
create policy "avatars owner write" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
