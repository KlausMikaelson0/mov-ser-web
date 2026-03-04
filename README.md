# Global Cinema AI

Premium, Netflix-style streaming UI built with **Next.js 14 (App Router)**, **Tailwind CSS**, **TypeScript**, **Framer Motion**, and **Lucide**.

## Features

- **Premium dark theme** (black background, Netflix red/gold accents)
- **Country filters**: Turkish, Indian, Arabic, Korean, Global
- **Smart filtering**: Country + Genre + Trending (TMDB)
- **Hover-to-preview** trailers (YouTube embed, desktop)
- **AI subtitles hook**: `POST /api/ai/subtitles` uses OpenAI Whisper to return **VTT**
- **Auth + My List**: Supabase magic-link login + `my_list` table (RLS policies included)

## Quickstart

1. Install deps:

```bash
npm install
```

2. Create `.env.local` from `.env.example` and set:
   - `TMDB_API_KEY`
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENAI_API_KEY` (optional; only needed for `/api/ai/subtitles`)

3. Run dev server:

```bash
npm run dev
```

## Supabase setup

Run the SQL in `supabase/schema.sql` to create the `my_list` table + RLS policies.

## Hero video background

Add a file at `public/hero.mp4` or set `NEXT_PUBLIC_HERO_VIDEO` to a hosted MP4 URL.

