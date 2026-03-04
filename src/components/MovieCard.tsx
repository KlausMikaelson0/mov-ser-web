"use client";

import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, Plus, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { TMDB_IMAGE_BASE } from "@/services/tmdbService";
import type { TmdbMovie } from "@/types/tmdb";

type Props = {
  movie: TmdbMovie;
  countryLabel?: string;
  onAddToMyList?: (movie: TmdbMovie) => void;
};

async function fetchTrailerKey(movieId: number) {
  const res = await fetch(`/api/tmdb/movie/${movieId}/trailer`, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as { youtubeKey: string | null };
  return data.youtubeKey;
}

export const MovieCard = memo(function MovieCard({ movie, countryLabel, onAddToMyList }: Props) {
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : undefined;
  const rating = useMemo(() => (Number.isFinite(movie.vote_average) ? Math.round(movie.vote_average * 10) / 10 : 0), [
    movie.vote_average
  ]);

  const [hovered, setHovered] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [loadingTrailer, setLoadingTrailer] = useState(false);
  const hoverTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    };
  }, []);

  const posterUrl = movie.poster_path ? `${TMDB_IMAGE_BASE}/w500${movie.poster_path}` : null;
  const backdropUrl = movie.backdrop_path ? `${TMDB_IMAGE_BASE}/w780${movie.backdrop_path}` : null;

  const onEnter = () => {
    setHovered(true);
    if (trailerKey || loadingTrailer) return;
    hoverTimer.current = window.setTimeout(async () => {
      setLoadingTrailer(true);
      try {
        const key = await fetchTrailerKey(movie.id);
        setTrailerKey(key);
      } finally {
        setLoadingTrailer(false);
      }
    }, 450);
  };

  const onLeave = () => {
    setHovered(false);
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };

  return (
    <motion.div
      layout
      onHoverStart={onEnter}
      onHoverEnd={onLeave}
      className={cn(
        "group relative overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10",
        "transition will-change-transform"
      )}
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
    >
      <div className="relative aspect-[2/3] w-full">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={movie.title}
            fill
            sizes="(max-width: 768px) 45vw, (max-width: 1200px) 22vw, 16vw"
            className="object-cover"
            priority={false}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-white/10 to-black/30">
            <span className="text-sm text-white/70">No poster</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-90" />

        <div
          className={cn(
            "absolute inset-x-2 bottom-2 flex items-end justify-between gap-2",
            "opacity-100 transition-opacity duration-200"
          )}
        >
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{movie.title}</div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-white/70">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-gca-gold" />
                {rating.toFixed(1)}
              </span>
              {year ? <span>{year}</span> : null}
              {countryLabel ? <span className="rounded-md bg-white/10 px-1.5 py-0.5">{countryLabel}</span> : null}
            </div>
          </div>
        </div>

        <div
          className={cn(
            "absolute inset-0 hidden md:block",
            "opacity-0 transition-opacity duration-200",
            hovered ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="absolute inset-0 bg-black/35" />
          {trailerKey ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1`}
              title={`${movie.title} trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : backdropUrl ? (
            <Image src={backdropUrl} alt="" fill className="object-cover opacity-75" />
          ) : null}

          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <button
              type="button"
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gca-red px-3 py-2 text-xs font-semibold text-white shadow-glow transition hover:brightness-110"
            >
              <Play className="h-4 w-4" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => onAddToMyList?.(movie)}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
            >
              <Plus className="h-4 w-4" />
              My List
            </button>
          </div>

          {loadingTrailer ? (
            <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 text-[11px] text-white/80 ring-1 ring-white/10">
              Loading preview…
            </div>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
});

