"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import type { Movie } from "@/lib/tmdb/types";
import { tmdbImageUrl } from "@/lib/tmdb/image";
import { cn } from "@/lib/cn";

function yearFromDate(date: string | null) {
  if (!date) return "—";
  return date.slice(0, 4);
}

function formatRating(v: number) {
  if (!Number.isFinite(v)) return "—";
  return v.toFixed(1);
}

export function MovieCard({ movie }: { movie: Movie }) {
  const reduceMotion = useReducedMotion();
  const poster = tmdbImageUrl(movie.posterPath, "w500");
  const backdrop = tmdbImageUrl(movie.backdropPath, "w780");
  const country = movie.countryCode ?? movie.originalLanguage.toUpperCase();

  return (
    <motion.article
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-gc-border bg-gc-panel/40",
        "shadow-[0_0_0_1px_rgba(255,255,255,0.05)]"
      )}
    >
      <Link href={`/movie/${movie.id}`} className="relative block aspect-[2/3] w-full">
        {poster ? (
          <Image
            src={poster}
            alt={movie.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
            priority={false}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gc-panel2 text-xs text-gc-muted">
            No poster
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/10 opacity-90" />

        <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/55 px-2 py-1 text-xs text-white/90">
          <Star className="h-3.5 w-3.5 text-gc-gold" aria-hidden="true" />
          <span className="font-semibold tabular-nums">{formatRating(movie.voteAverage)}</span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="line-clamp-2 text-sm font-semibold leading-snug text-white">{movie.title}</div>
          <div className="mt-1 flex items-center gap-2 text-xs text-white/70">
            <span className="tabular-nums">{yearFromDate(movie.releaseDate)}</span>
            <span className="h-1 w-1 rounded-full bg-white/35" aria-hidden="true" />
            <span className="uppercase tracking-wide">{country}</span>
          </div>
        </div>
      </Link>

      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      >
        <div className="absolute inset-0 bg-black/35" />

        {backdrop ? (
          <Image
            src={backdrop}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className="object-cover opacity-40 blur-[1px]"
            priority={false}
          />
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="line-clamp-3 text-xs leading-relaxed text-white/75">{movie.overview || "No overview available."}</p>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              aria-label="Add to My List (Supabase auth coming soon)"
            >
              <Plus className="h-4 w-4 text-gc-gold" />
              My List
            </button>
            <div className="text-[11px] text-white/60">No ads</div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

