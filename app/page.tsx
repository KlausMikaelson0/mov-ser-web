import HeroSection from "@/components/HeroSection";
import MovieCard from "@/components/MovieCard";
import Navbar from "@/components/Navbar";
import VideoPlayer from "@/components/VideoPlayer";
import {
  COUNTRY_CODE_SET,
  DEFAULT_COUNTRY,
  FALLBACK_GENRES,
  LEGAL_PREVIEW_SOURCES,
} from "@/lib/constants";
import { getMovieGenres, getMoviesByFilters } from "@/lib/tmdbService";
import type { CountryCode } from "@/lib/types";

interface HomePageProps {
  searchParams?: {
    country?: string | string[];
    genre?: string | string[];
    trending?: string | string[];
  };
}

function firstParam(value?: string | string[]): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

function parseCountry(value?: string): CountryCode {
  const candidate = value?.toUpperCase();
  if (candidate && COUNTRY_CODE_SET.has(candidate as CountryCode)) {
    return candidate as CountryCode;
  }
  return DEFAULT_COUNTRY;
}

function parseGenreId(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }
  const genreId = Number(value);
  return Number.isFinite(genreId) && genreId > 0 ? genreId : undefined;
}

function parseTrending(value?: string): boolean {
  if (!value) {
    return false;
  }
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const selectedCountry = parseCountry(firstParam(searchParams?.country));
  const selectedGenreId = parseGenreId(firstParam(searchParams?.genre));
  const isTrending = parseTrending(firstParam(searchParams?.trending));

  const [movies, genres] = await Promise.all([
    getMoviesByFilters({
      country: selectedCountry,
      genreId: selectedGenreId,
      trending: isTrending,
    }),
    getMovieGenres(),
  ]);

  const safeGenres = genres.length > 0 ? genres : FALLBACK_GENRES;
  const featuredMovie = movies[0] ?? null;

  return (
    <main className="pb-12">
      <Navbar
        selectedCountry={selectedCountry}
        selectedGenreId={selectedGenreId}
        isTrending={isTrending}
        genres={safeGenres}
      />

      <HeroSection featuredMovie={featuredMovie} />

      <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-white">
              {isTrending ? "Trending Now" : "Discover Titles"}
            </h2>
            <p className="text-sm text-white/65">
              Country: <span className="font-medium text-white">{selectedCountry}</span>
              {selectedGenreId ? (
                <>
                  {" "}
                  • Genre ID: <span className="font-medium text-white">{selectedGenreId}</span>
                </>
              ) : null}
            </p>
          </div>
          <p className="text-xs text-white/50">
            Powered by TMDB discover endpoints + AI subtitle overlay pipeline.
          </p>
        </div>

        {movies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/20 bg-zinc-950/70 p-6 text-sm text-white/70">
            No movies matched this filter. Try a different country, genre, or disable trending.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-7xl space-y-4 px-4 py-4 sm:px-6">
        <div className="space-y-1">
          <h3 className="text-xl font-semibold text-white">Legal Player + AI Subtitles</h3>
          <p className="text-sm text-white/65">
            Embed YouTube official sources and public-domain streams while generating multilingual
            subtitles with OpenAI Whisper.
          </p>
        </div>

        <VideoPlayer
          title={featuredMovie?.title ?? "Global Cinema AI Preview"}
          youtubeVideoId={LEGAL_PREVIEW_SOURCES.youtubeVideoId}
          sourceUrl={LEGAL_PREVIEW_SOURCES.videoUrl}
          aiMediaUrl={LEGAL_PREVIEW_SOURCES.videoUrl}
        />
      </section>
    </main>
  );
}
