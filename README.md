# Global Cinema AI

A premium, Netflix-style streaming interface built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**.

## Core Features

- **Premium dark UI** (black + Netflix red/gold accents)
- **Country-aware navigation filters** (Turkish, Indian, Arabic, Korean, Global)
- **Smart TMDB filtering** by country, genre, and trending
- **Immersive hero** with dynamic legal/public-domain video background
- **Hover-preview movie cards** with metadata (rating, year, country)
- **Custom video player** with AI subtitle overlay placeholder
- **Whisper integration route** (`/api/subtitles`) for subtitle generation
- **Supabase authentication + My List** support
- **No-ads focused experience**

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- TypeScript
- Framer Motion
- Lucide React
- TMDB API
- OpenAI Whisper API
- Supabase (Auth + storage of My List entries)

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

3. Run development server:

   ```bash
   npm run dev
   ```

4. Open:

   `http://localhost:3000`

## Supabase Table (My List)

Create a `my_list` table with these columns:

- `id` (uuid, default `gen_random_uuid()`, primary key)
- `user_id` (uuid, foreign key to `auth.users.id`)
- `movie_id` (bigint)
- `movie_payload` (jsonb)
- `created_at` (timestamp with time zone, default `now()`)

Recommended unique constraint:

- `(user_id, movie_id)`

## Environment Variables

See `.env.example` for all required keys.
