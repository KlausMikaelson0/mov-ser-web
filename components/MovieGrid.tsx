"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

import MovieCard from "@/components/MovieCard";
import MyListButton from "@/components/MyListButton";
import VideoPlayer from "@/components/VideoPlayer";
import type { Movie } from "@/lib/types/movie";

interface MovieGridProps {
  movies: Movie[];
}

export default function MovieGrid({ movies }: MovieGridProps) {
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  if (movies.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-8 text-center text-zinc-300">
        No titles matched your filters. Try switching country, genre, or trending options.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onPlay={setSelectedMovie}
            actionSlot={<MyListButton movie={movie} />}
          />
        ))}
      </div>

      <AnimatePresence>
        {selectedMovie && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
            onClick={() => setSelectedMovie(null)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-5xl rounded-2xl border border-zinc-700 bg-zinc-950 p-4 shadow-card md:p-6"
            >
              <button
                type="button"
                onClick={() => setSelectedMovie(null)}
                className="absolute right-3 top-3 rounded-full border border-zinc-600 bg-black/70 p-2 text-zinc-200 hover:text-white"
                aria-label="Close player"
              >
                <X className="h-4 w-4" />
              </button>

              <h2 className="pr-10 text-xl font-semibold text-white md:text-2xl">
                {selectedMovie.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm text-zinc-300">{selectedMovie.overview}</p>

              <div className="mt-4">
                <VideoPlayer
                  title={selectedMovie.title}
                  youtubeVideoId={selectedMovie.trailerYouTubeId}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
