# Global Cinema AI

Premium, Netflix-style streaming frontend built with **Next.js 14 App Router**, **Tailwind CSS**, **TypeScript**, **Framer Motion**, and **Lucide React**.

## Features

- Dark, cinematic UI with red/gold accent styling.
- Smart filtering by **Country**, **Genre**, and **Trending Now** via TMDB.
- Hover-animated movie cards with rich metadata.
- Hero section with immersive video background.
- Legal playback strategy: YouTube official embeds + public-domain video URL support.
- AI subtitle generation route using OpenAI Whisper integration logic.
- Supabase utility layer for authentication and `My List`.

## Core Files

- `app/layout.tsx` — main wrapper and global metadata.
- `components/Navbar.tsx` — responsive, country-aware navigation and filters.
- `components/MovieCard.tsx` — optimized movie tile with hover interactions.
- `components/VideoPlayer.tsx` — custom player with AI subtitle overlay support.
- `lib/tmdbService.ts` — TMDB country/genre/trending filtering service.

## Environment Variables

Copy `.env.example` to `.env.local` and fill values:

```bash
TMDB_API_KEY=
TMDB_BEARER_TOKEN=
OPENAI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run start
```
