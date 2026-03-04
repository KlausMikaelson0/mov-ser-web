"use client";

import { motion } from "framer-motion";
import { Play, Sparkles } from "lucide-react";

import { HERO_BACKGROUND_VIDEO } from "@/lib/constants";
import type { Movie } from "@/lib/types";

interface HeroSectionProps {
  featuredMovie: Movie | null;
}

export default function HeroSection({ featuredMovie }: HeroSectionProps) {
  return (
    <section className="relative min-h-[68vh] overflow-hidden border-b border-white/10">
      <video
        className="absolute inset-0 h-full w-full object-cover opacity-55"
        src={HERO_BACKGROUND_VIDEO}
        autoPlay
        muted
        loop
        playsInline
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />

      <div className="relative mx-auto flex min-h-[68vh] w-full max-w-7xl items-end px-4 pb-12 pt-20 sm:px-6 md:items-center md:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="max-w-2xl space-y-4"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-netflix-gold/35 bg-netflix-gold/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-netflix-gold">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Global Discovery
          </span>

          <h1 className="text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl">
            Watch Cinema Without Borders
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Discover Turkish, Indian, Arabic, Korean, and Global titles in one premium no-ads
            experience. AI subtitle generation bridges language gaps in real time.
          </p>

          {featuredMovie ? (
            <div className="space-y-2 rounded-xl border border-white/15 bg-black/40 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-widest text-netflix-red">Featured Now</p>
              <h2 className="text-xl font-semibold text-white">{featuredMovie.title}</h2>
              <p className="line-clamp-3 text-sm text-white/75">{featuredMovie.overview}</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/90"
            >
              <Play className="h-4 w-4 fill-black" />
              Play Demo
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Add to My List
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
