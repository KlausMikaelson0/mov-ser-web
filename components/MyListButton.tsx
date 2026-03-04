"use client";

import { Bookmark, Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  addMovieToMyList,
  getCurrentUser,
  isMovieSaved,
  removeMovieFromMyList
} from "@/lib/services/myListService";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Movie } from "@/lib/types/movie";

interface MyListButtonProps {
  movie: Movie;
}

export default function MyListButton({ movie }: MyListButtonProps) {
  const router = useRouter();
  const client = useMemo(() => getSupabaseBrowserClient(), []);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadSavedState = async () => {
      if (!client) {
        setIsReady(true);
        return;
      }

      const user = await getCurrentUser(client);

      if (!user) {
        setIsReady(true);
        return;
      }

      try {
        const saved = await isMovieSaved(client, user.id, movie.id);
        setIsSaved(saved);
      } catch (error) {
        console.error("Failed to load My List state:", error);
      } finally {
        setIsReady(true);
      }
    };

    void loadSavedState();
  }, [client, movie.id]);

  const toggleMyList = async () => {
    if (!client) {
      alert("Configure Supabase environment variables to enable My List.");
      return;
    }

    const user = await getCurrentUser(client);

    if (!user) {
      router.push("/auth");
      return;
    }

    setIsLoading(true);
    try {
      if (isSaved) {
        await removeMovieFromMyList(client, user.id, movie.id);
        setIsSaved(false);
      } else {
        await addMovieToMyList(client, user.id, movie);
        setIsSaved(true);
      }
    } catch (error) {
      console.error("My List update failed:", error);
      alert("Unable to update My List. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleMyList}
      disabled={isLoading || !isReady}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium transition ${
        isSaved
          ? "border-accentGold bg-accentGold/20 text-accentGold"
          : "border-zinc-700 bg-black/55 text-zinc-300 hover:border-accentRed/70 hover:text-white"
      } disabled:cursor-not-allowed disabled:opacity-70`}
      aria-label={isSaved ? "Remove from My List" : "Add to My List"}
      title={isSaved ? "Saved to My List" : "Add to My List"}
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : isSaved ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Bookmark className="h-3.5 w-3.5" />
      )}
      My List
    </button>
  );
}
