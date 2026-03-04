create table if not exists public.my_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tmdb_id bigint not null,
  title text not null,
  poster_path text,
  backdrop_path text,
  release_date text,
  vote_average double precision,
  origin_country text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  unique (user_id, tmdb_id)
);

alter table public.my_list enable row level security;

create policy "my_list_select_own"
on public.my_list
for select
to authenticated
using (auth.uid() = user_id);

create policy "my_list_insert_own"
on public.my_list
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "my_list_update_own"
on public.my_list
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "my_list_delete_own"
on public.my_list
for delete
to authenticated
using (auth.uid() = user_id);

