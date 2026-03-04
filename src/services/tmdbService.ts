import type { TmdbGenre, TmdbMovie, TmdbPagedResponse, TmdbVideo } from "@/types/tmdb";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

function getApiKey() {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("Missing TMDB_API_KEY");
  return key;
}

function toQuery(params: Record<string, string | number | boolean | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

async function tmdbFetch<T>(path: string, params: Record<string, string | number | boolean | undefined>) {
  const apiKey = getApiKey();
  const qs = toQuery({ api_key: apiKey, ...params });
  const url = `${TMDB_BASE_URL}${path}?${qs}`;

  const res = await fetch(url, {
    next: { revalidate: 60 }
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`TMDB request failed (${res.status}): ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

export type CountryFilterKey = "turkish" | "indian" | "arabic" | "korean" | "global";

export const COUNTRY_FILTERS: Array<{ key: CountryFilterKey; label: string; originCountries?: string[] }> = [
  { key: "turkish", label: "Turkish", originCountries: ["TR"] },
  { key: "indian", label: "Indian", originCountries: ["IN"] },
  { key: "arabic", label: "Arabic", originCountries: ["AE", "SA", "EG"] },
  { key: "korean", label: "Korean", originCountries: ["KR"] },
  { key: "global", label: "Global" }
];

export async function getTrendingMovies(opts?: { timeWindow?: "day" | "week"; page?: number }) {
  const timeWindow = opts?.timeWindow ?? "week";
  const page = opts?.page ?? 1;
  return await tmdbFetch<TmdbPagedResponse<TmdbMovie>>(`/trending/movie/${timeWindow}`, { page });
}

export async function discoverMovies(opts: {
  page?: number;
  originCountries?: string[];
  genreId?: number;
  sortBy?: "popularity.desc" | "vote_average.desc" | "primary_release_date.desc";
}) {
  const page = opts.page ?? 1;
  const sortBy = opts.sortBy ?? "popularity.desc";
  const with_origin_country = opts.originCountries?.length ? opts.originCountries.join("|") : undefined;
  const with_genres = opts.genreId ? String(opts.genreId) : undefined;

  return await tmdbFetch<TmdbPagedResponse<TmdbMovie>>("/discover/movie", {
    page,
    include_adult: false,
    include_video: false,
    language: "en-US",
    sort_by: sortBy,
    with_origin_country,
    with_genres,
    "vote_count.gte": 100
  });
}

export async function getMovieGenres() {
  const data = await tmdbFetch<{ genres: TmdbGenre[] }>("/genre/movie/list", { language: "en" });
  return data.genres;
}

export async function getMovieVideos(movieId: number) {
  const data = await tmdbFetch<{ id: number; results: TmdbVideo[] }>(`/movie/${movieId}/videos`, {
    language: "en-US"
  });

  return data.results;
}

