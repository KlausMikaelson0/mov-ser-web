import "server-only";

import type { Movie, MovieDetails, TmdbTimeWindow } from "@/lib/tmdb/types";

type TmdbListResponse<T> = {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
};

type TmdbMovieListItem = {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  original_language: string;
};

type TmdbVideo = {
  id: string;
  key: string;
  name: string;
  site: "YouTube" | string;
  type: "Trailer" | "Teaser" | "Clip" | string;
  official?: boolean;
};

type TmdbMovieDetails = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number;
  vote_count: number;
  original_language: string;
  runtime: number | null;
  genres: Array<{ id: number; name: string }>;
};

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}. Add it to .env.local (see .env.example).`);
  }
  return value;
}

const TMDB_BASE = "https://api.themoviedb.org/3";

function toMovie(item: TmdbMovieListItem, countryCode?: string): Movie {
  const title = item.title ?? item.name ?? "Untitled";
  const releaseDate = item.release_date ?? item.first_air_date ?? null;

  return {
    id: item.id,
    title,
    overview: item.overview,
    posterPath: item.poster_path,
    backdropPath: item.backdrop_path,
    releaseDate,
    voteAverage: item.vote_average,
    voteCount: item.vote_count,
    originalLanguage: item.original_language,
    ...(countryCode ? { countryCode } : {})
  };
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  opts: { revalidateSeconds?: number } = {}
): Promise<T> {
  const apiKey = requireEnv("TMDB_API_KEY");
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");

  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    url.searchParams.set(k, String(v));
  }

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    next: { revalidate: opts.revalidateSeconds ?? 300 }
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`TMDB request failed (${res.status}) ${path}${text ? `: ${text}` : ""}`);
  }

  return (await res.json()) as T;
}

export async function getTrendingMovies(args: { timeWindow?: TmdbTimeWindow; page?: number } = {}) {
  const { timeWindow = "week", page = 1 } = args;
  const data = await tmdbFetch<TmdbListResponse<TmdbMovieListItem>>(`/trending/movie/${timeWindow}`, { page });
  return {
    ...data,
    results: data.results.map((m) => toMovie(m))
  };
}

export async function discoverMovies(args: {
  originCountry?: string; // e.g. TR, IN, AE, KR
  genreId?: number;
  page?: number;
  sortBy?: string; // e.g. popularity.desc
  includeAdult?: boolean;
}) {
  const { originCountry, genreId, page = 1, sortBy = "popularity.desc", includeAdult = false } = args;

  const data = await tmdbFetch<TmdbListResponse<TmdbMovieListItem>>(
    "/discover/movie",
    {
      page,
      sort_by: sortBy,
      include_adult: includeAdult,
      ...(originCountry ? { with_origin_country: originCountry } : {}),
      ...(genreId ? { with_genres: genreId } : {}),
      "vote_count.gte": 30
    },
    { revalidateSeconds: 600 }
  );

  return {
    ...data,
    results: data.results.map((m) => toMovie(m, originCountry))
  };
}

export async function getMovieVideos(movieId: number) {
  const data = await tmdbFetch<{ id: number; results: TmdbVideo[] }>(`/movie/${movieId}/videos`, {}, { revalidateSeconds: 3600 });
  return data.results;
}

export async function getMovieDetails(movieId: number): Promise<MovieDetails> {
  const d = await tmdbFetch<TmdbMovieDetails>(`/movie/${movieId}`, {}, { revalidateSeconds: 3600 });
  return {
    id: d.id,
    title: d.title,
    overview: d.overview,
    posterPath: d.poster_path,
    backdropPath: d.backdrop_path,
    releaseDate: d.release_date,
    voteAverage: d.vote_average,
    voteCount: d.vote_count,
    originalLanguage: d.original_language,
    runtime: d.runtime,
    genres: d.genres
  };
}

export function pickBestYouTubeTrailer(videos: TmdbVideo[]) {
  const yt = videos.filter((v) => v.site === "YouTube");
  const trailer =
    yt.find((v) => v.type === "Trailer" && v.official) ??
    yt.find((v) => v.type === "Trailer") ??
    yt.find((v) => v.type === "Teaser") ??
    yt[0];
  return trailer ?? null;
}

