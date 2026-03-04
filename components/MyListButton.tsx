"use client";

import { useCallback, useMemo, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export function MyListButton({
  tmdbId,
  className
}: {
  tmdbId: number;
  className?: string;
}) {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = useCallback(async () => {
    if (!supabase) return;
    setBusy(true);
    try {
      const { data: sessionRes } = await supabase.auth.getSession();
      const userId = sessionRes.session?.user.id;
      if (!userId) return;

      if (!saved) {
        await supabase.from("my_list").upsert({ user_id: userId, tmdb_id: tmdbId }, { onConflict: "user_id,tmdb_id" });
        setSaved(true);
      } else {
        await supabase.from("my_list").delete().eq("user_id", userId).eq("tmdb_id", tmdbId);
        setSaved(false);
      }
    } finally {
      setBusy(false);
    }
  }, [supabase, saved, tmdbId]);

  const disabled = !supabase || busy;
  const Icon = saved ? BookmarkCheck : Bookmark;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={toggle}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      aria-label={!supabase ? "My List requires Supabase env vars" : saved ? "Remove from My List" : "Add to My List"}
      title={!supabase ? "Configure Supabase env vars to enable My List" : undefined}
    >
      <Icon className="h-4 w-4 text-gc-gold" />
      My List
    </button>
  );
}

