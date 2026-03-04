import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { HeroMedia } from "@/components/HeroMedia";
import { tmdbImageUrl } from "@/lib/tmdb/image";
import { getMovieVideos, getTrendingMovies, pickBestYouTubeTrailer } from "@/lib/tmdbService";

export async function Hero() {
  const trending = await getTrendingMovies({ timeWindow: "week", page: 1 });
  const featured = trending.results.find((m) => m.backdropPath) ?? trending.results[0];

  if (!featured) return null;

  const videos = await getMovieVideos(featured.id).catch(() => []);
  const best = pickBestYouTubeTrailer(videos);
  const backdrop = tmdbImageUrl(featured.backdropPath, "w1280");

  return (
    <section className="relative overflow-hidden border-b border-gc-border">
      <HeroMedia youtubeVideoId={best?.key ?? null} backdropUrl={backdrop} />

      <div className="relative">
        <div className="gc-container py-12 sm:py-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/35 px-3 py-1 text-xs font-semibold text-white/85">
              <span className="h-1.5 w-1.5 rounded-full bg-gc-red" aria-hidden="true" />
              Featured • Trending this week
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {featured.title}
            </h1>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/70 sm:text-base">
              {featured.overview || "Discover global cinema with a premium, no-ads experience."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="#trending"
                className="inline-flex items-center gap-2 rounded-full bg-gc-red px-5 py-2.5 text-sm font-semibold text-white shadow-glowRed transition hover:brightness-110"
              >
                <PlayCircle className="h-5 w-5" aria-hidden="true" />
                Start Watching
              </Link>

              <Link
                href="/country/TR"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Explore Countries
              </Link>
            </div>

            <div className="mt-6 text-xs text-white/55">
              Legal-first strategy: embed public domain & official YouTube sources. AI subtitles overlay via Whisper integration placeholder.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

