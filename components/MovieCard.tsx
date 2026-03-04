"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Play, Star } from "lucide-react";
import { memo, useMemo, useState } from "react";

import { COUNTRY_FILTERS } from "@/lib/constants/filters";
import type { Movie } from "@/lib/types/movie";
import { getTMDBImageUrl } from "@/lib/utils/tmdbImage";

interface MovieCardProps {
  movie: Movie;
  onPlay: (movie: Movie) => void;
  actionSlot?: React.ReactNode;
}

const countryLabelMap = new Map(
  COUNTRY_FILTERS.map((country) => [country.code, country.label])
);

function MovieCard({ movie, onPlay, actionSlot }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const year = useMemo(
    () => (movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : "N/A"),
    [movie.releaseDate]
  );

  const poster = getTMDBImageUrl(movie.posterPath, "w500");
  const backdrop = getTMDBImageUrl(movie.backdropPath, "w780");
  const countryLabel = countryLabelMap.get(movie.countryCode) ?? "Global";

  return (
    <motion.article
      layout
      whileHover={{ y: -8, scale: 1.03 }}
      transition={{ duration: 0.2 }}
      className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-card"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => onPlay(movie)}
        className="relative block aspect-[2/3] w-full overflow-hidden text-left"
      >
        {poster ? (
          <Image
            src={poster}
            alt={movie.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className="object-cover transition duration-500 group-hover:scale-105 group-hover:opacity-10"
            priority={false}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950" />
        )}

        {backdrop && (
          <Image
            src={backdrop}
            alt={`${movie.title} preview`}
            fill
            sizes="(max-width: 1200px) 30vw, 25vw"
            className={`object-cover transition duration-500 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-3">
          <h3 className="line-clamp-1 text-sm font-semibold text-white md:text-base">
            {movie.title}
          </h3>
          <div className="mt-2 flex items-center gap-3 text-xs text-zinc-200">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-accentGold" />
              {movie.rating.toFixed(1)}
            </span>
            <span>{year}</span>
            <span>{countryLabel}</span>
          </div>
        </div>

        <div
          className={`absolute right-3 top-3 rounded-full border border-white/20 bg-black/60 p-2 text-white transition ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <Play className="h-4 w-4 fill-current" />
        </div>
      </button>

      {actionSlot && <div className="absolute left-3 top-3 z-10">{actionSlot}</div>}
    </motion.article>
  );
}

export default memo(MovieCard);
