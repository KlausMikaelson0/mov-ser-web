import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Star } from "lucide-react";
import { VideoPlayer } from "@/components/VideoPlayer";
import { tmdbImageUrl } from "@/lib/tmdb/image";
import { getMovieDetails, getMovieVideos, pickBestYouTubeTrailer } from "@/lib/tmdbService";

function yearFromDate(date: string | null) {
  if (!date) return "—";
  return date.slice(0, 4);
}

export default async function MoviePage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) {
    return (
      <div className="gc-container py-10">
        <p className="text-sm text-gc-muted">Invalid movie id.</p>
      </div>
    );
  }

  const [movie, videos] = await Promise.all([getMovieDetails(id), getMovieVideos(id).catch(() => [])]);
  const best = pickBestYouTubeTrailer(videos);
  const poster = tmdbImageUrl(movie.posterPath, "w500");

  return (
    <div className="gc-container pb-12 pt-6">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-gc-border bg-gc-panel/40 px-3 py-1.5 text-sm text-white/80 transition hover:bg-gc-panel hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="flex gap-4 lg:block">
          <div className="relative aspect-[2/3] w-28 overflow-hidden rounded-xl border border-gc-border bg-gc-panel2 sm:w-36 lg:w-full">
            {poster ? <Image src={poster} alt={movie.title} fill className="object-cover" /> : null}
          </div>
          <div className="min-w-0 lg:mt-4">
            <h1 className="text-2xl font-semibold tracking-tight text-white">{movie.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/70">
              <span className="tabular-nums">{yearFromDate(movie.releaseDate)}</span>
              <span className="h-1 w-1 rounded-full bg-white/35" aria-hidden="true" />
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 text-gc-gold" />
                <span className="tabular-nums">{movie.voteAverage.toFixed(1)}</span>
              </span>
              {movie.runtime ? (
                <>
                  <span className="h-1 w-1 rounded-full bg-white/35" aria-hidden="true" />
                  <span className="tabular-nums">{movie.runtime} min</span>
                </>
              ) : null}
            </div>

            {movie.genres.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {movie.genres.slice(0, 4).map((g) => (
                  <span
                    key={g.id}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/75"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="space-y-4">
          {best ? (
            <VideoPlayer source={{ type: "youtube", videoId: best.key }} />
          ) : (
            <div className="rounded-xl border border-gc-border bg-gc-panel/40 p-6 text-sm text-gc-muted">
              Trailer unavailable for this title.
            </div>
          )}
          <p className="text-sm leading-relaxed text-white/70">{movie.overview || "No overview available."}</p>
        </div>
      </div>
    </div>
  );
}

