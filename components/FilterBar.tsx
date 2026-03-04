"use client";

import { Flame, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { Genre } from "@/lib/types/movie";

interface FilterBarProps {
  genres: Genre[];
  activeGenreId?: number;
  trendingOnly: boolean;
}

const updateParam = (
  params: URLSearchParams,
  key: string,
  value?: string | number | boolean
) => {
  if (value === undefined || value === "" || value === false) {
    params.delete(key);
    return;
  }

  params.set(key, String(value));
};

export default function FilterBar({
  genres,
  activeGenreId,
  trendingOnly
}: FilterBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const pushWithParams = (mutator: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutator(params);

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div className="glass-panel mb-6 flex flex-col gap-4 rounded-xl p-4 md:flex-row md:items-center md:justify-between">
      <div className="inline-flex items-center gap-2 text-sm text-zinc-200">
        <SlidersHorizontal className="h-4 w-4 text-accentGold" />
        Smart Filters
      </div>

      <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
        <label className="inline-flex items-center gap-2 text-sm text-zinc-300">
          <span>Genre</span>
          <select
            value={activeGenreId ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              pushWithParams((params) => updateParam(params, "genre", value));
            }}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-accentRed"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() =>
            pushWithParams((params) =>
              updateParam(params, "trending", trendingOnly ? undefined : true)
            )
          }
          className={`inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${
            trendingOnly
              ? "border-accentRed bg-accentRed/20 text-accentGold"
              : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-accentGold/70"
          }`}
        >
          <Flame className="h-4 w-4" />
          Trending Now
        </button>
      </div>
    </div>
  );
}
