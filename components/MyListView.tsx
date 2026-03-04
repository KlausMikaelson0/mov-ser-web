"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import MovieGrid from "@/components/MovieGrid";
import { fetchMyList, getCurrentUser } from "@/lib/services/myListService";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Movie } from "@/lib/types/movie";

export default function MyListView() {
  const client = useMemo(() => getSupabaseBrowserClient(), []);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!client) {
        setError("Configure Supabase keys to enable My List.");
        setIsLoading(false);
        return;
      }

      try {
        const user = await getCurrentUser(client);

        if (!user) {
          setRequiresAuth(true);
          setIsLoading(false);
          return;
        }

        const list = await fetchMyList(client, user.id);
        setMovies(list);
      } catch (loadError) {
        console.error(loadError);
        setError("Unable to load My List right now.");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [client]);

  if (isLoading) {
    return <div className="text-sm text-zinc-300">Loading your saved list...</div>;
  }

  if (error) {
    return <div className="text-sm text-zinc-300">{error}</div>;
  }

  if (requiresAuth) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-6 text-sm text-zinc-300">
        <p>Sign in to create your personal watchlist.</p>
        <Link href="/auth" className="mt-3 inline-block text-accentGold hover:text-accentRed">
          Go to Sign In
        </Link>
      </div>
    );
  }

  return <MovieGrid movies={movies} />;
}
