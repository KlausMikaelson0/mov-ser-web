"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { TmdbMovie } from "@/types/tmdb";
import { MovieCard } from "@/components/MovieCard";

export function MovieGrid({ movies, countryLabel }: { movies: TmdbMovie[]; countryLabel?: string }) {
  const router = useRouter();

  const onAddToMyList = useCallback(
    async (movie: TmdbMovie) => {
      const res = await fetch("/api/my-list", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tmdb_id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          backdrop_path: movie.backdrop_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          origin_country: movie.origin_country ?? []
        })
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        const msg = await res.text().catch(() => "Failed to add to list");
        throw new Error(msg);
      }

      router.refresh();
    },
    [router]
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m} countryLabel={countryLabel} onAddToMyList={onAddToMyList} />
      ))}
    </div>
  );
}

