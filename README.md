# Global Cinema AI

Premium, Netflix-style streaming UI built with **Next.js 14 (App Router)**, **Tailwind CSS**, **TypeScript**, **Framer Motion**, and **Lucide**.

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

3. Add your TMDB key:

- `TMDB_API_KEY`

4. Run the dev server:

```bash
npm run dev
```

## TMDB filtering

- **Trending Now**: `/` (TMDB Trending API)
- **Country filters**: `/country/TR`, `/country/IN`, `/country/AE`, `/country/KR` (TMDB Discover API via `with_origin_country`)

## AI Subtitles (Whisper integration placeholder)

This repo includes a server route that accepts a media file upload and returns subtitle cues:

- `POST /api/ai/subtitles` (multipart/form-data with `file`)

Env var required:

- `OPENAI_API_KEY`

Response shape:

```json
{ "text": "...", "cues": [{ "startMs": 0, "endMs": 1200, "text": "..." }] }
```

## Supabase (Auth + My List scaffold)

Set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Suggested table

Create a `my_list` table with a composite unique key:

```sql
create table if not exists public.my_list (
  user_id uuid not null,
  tmdb_id bigint not null,
  created_at timestamptz not null default now(),
  primary key (user_id, tmdb_id)
);

alter table public.my_list enable row level security;

create policy "read own list"
on public.my_list for select
using (auth.uid() = user_id);

create policy "write own list"
on public.my_list for insert
with check (auth.uid() = user_id);

create policy "delete own list"
on public.my_list for delete
using (auth.uid() = user_id);
```

