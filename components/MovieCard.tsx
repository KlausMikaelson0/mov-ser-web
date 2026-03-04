"use client";

import Image from "next/image";
import { memo } from "react";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Plus, Star } from "lucide-react";

import { TMDB_IMAGE_BASE_URL } from "@/lib/constants";
import type { Movie } from "@/lib/types";

interface MovieCardProps {
  movie: Movie;
  onAddToList?: (movie: Movie) => void;
}

function MovieCardBase({ movie, onAddToList }: MovieCardProps) {
  const releaseYear = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : "N/A";
  const posterUrl = movie.posterPath ? `${TMDB_IMAGE_BASE_URL}${movie.posterPath}` : null;
  const country = movie.originCountry === "GLOBAL" ? "Global" : movie.originCountry;

  return (
    <motion.article
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className="group relative overflow-hidden rounded-xl border border-white/10 bg-zinc-950 shadow-2xl shadow-black/40"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={movie.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 18vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-b from-zinc-900 to-black px-4 text-center text-sm text-white/60">
            Poster unavailable
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
      </div>

      <div className="absolute inset-x-0 bottom-0 space-y-3 p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-white">{movie.title}</h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/80">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3 w-3 text-netflix-gold" />
            {movie.voteAverage.toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3 w-3 text-netflix-red" />
            {releaseYear}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-white/70" />
            {country}
          </span>
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-white/70">{movie.overview}</p>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onAddToList?.(movie)}
            className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/20"
          >
            <Plus className="h-3 w-3" />
            My List
          </button>
          <span className="rounded-md bg-netflix-red/90 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white">
            Preview
          </span>
        </div>
      </div>
    </motion.article>
  );
}

const MovieCard = memo(MovieCardBase);
MovieCard.displayName = "MovieCard";

export default MovieCard;
