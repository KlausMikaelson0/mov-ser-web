create table if not exists public.my_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  movie_id bigint not null,
  movie_payload jsonb not null,
  created_at timestamptz not null default now()
);

create unique index if not exists my_list_user_id_movie_id_key
  on public.my_list(user_id, movie_id);

alter table public.my_list enable row level security;

create policy "Users can view their own list"
  on public.my_list
  for select
  using (auth.uid() = user_id);

create policy "Users can insert into their own list"
  on public.my_list
  for insert
  with check (auth.uid() = user_id);

create policy "Users can delete from their own list"
  on public.my_list
  for delete
  using (auth.uid() = user_id);
