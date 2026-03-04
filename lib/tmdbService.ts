import "server-only";

import { COUNTRY_CODE_SET, DEFAULT_COUNTRY, FALLBACK_MOVIES } from "@/lib/constants";
import type { CountryCode, Genre, Movie, MovieFilterOptions } from "@/lib/types";

const TMDB_API_BASE_URL = "https://api.themoviedb.org/3";
const REVALIDATE_SECONDS = 60 * 30;

interface TMDBMovieResult {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  origin_country?: string[];
  original_language?: string;
}

interface TMDBMovieResponse {
  results: TMDBMovieResult[];
}

interface TMDBGenreResponse {
  genres: Genre[];
}

const localeToCountryMap: Record<string, CountryCode> = {
  tr: "TR",
  hi: "IN",
  ta: "IN",
  te: "IN",
  ar: "AE",
  ko: "KR",
};

function hasTMDBCredentials(): boolean {
  return Boolean(process.env.TMDB_BEARER_TOKEN || process.env.TMDB_API_KEY);
}

function resolveCountryCode(movie: TMDBMovieResult): CountryCode {
  const origin = movie.origin_country?.[0]?.toUpperCase();
  if (origin && COUNTRY_CODE_SET.has(origin as CountryCode)) {
    return origin as CountryCode;
  }

  const lang = movie.original_language ?? "";
  return localeToCountryMap[lang] ?? "GLOBAL";
}

function mapMovie(movie: TMDBMovieResult): Movie {
  return {
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseDate: movie.release_date ?? "",
    voteAverage: Number(movie.vote_average || 0),
    originCountry: resolveCountryCode(movie),
    originalLanguage: movie.original_language ?? "en",
  };
}

function withAPIKey(url: URL): void {
  if (!process.env.TMDB_BEARER_TOKEN && process.env.TMDB_API_KEY) {
    url.searchParams.set("api_key", process.env.TMDB_API_KEY);
  }
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
): Promise<T> {
  if (!hasTMDBCredentials()) {
    throw new Error("TMDB credentials are not configured.");
  }

  const url = new URL(`${TMDB_API_BASE_URL}${path}`);
  withAPIKey(url);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined) {
      return;
    }
    url.searchParams.set(key, String(value));
  });

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...(process.env.TMDB_BEARER_TOKEN
        ? { Authorization: `Bearer ${process.env.TMDB_BEARER_TOKEN}` }
        : {}),
    },
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`TMDB request failed (${response.status}): ${message}`);
  }

  return (await response.json()) as T;
}

export async function getMovieGenres(): Promise<Genre[]> {
  try {
    const data = await tmdbFetch<TMDBGenreResponse>("/genre/movie/list", {
      language: "en-US",
    });
    return data.genres ?? [];
  } catch {
    return [];
  }
}

export async function getMoviesByFilters({
  country = DEFAULT_COUNTRY,
  genreId,
  trending = false,
  page = 1,
}: MovieFilterOptions): Promise<Movie[]> {
  if (!hasTMDBCredentials()) {
    return FALLBACK_MOVIES.filter((movie) =>
      country === "GLOBAL" ? true : movie.originCountry === country,
    );
  }

  const endpoint = trending ? "/trending/movie/week" : "/discover/movie";
  const params: Record<string, string | number | boolean | undefined> = trending
    ? {
        language: "en-US",
        page,
      }
    : {
        include_adult: false,
        include_video: false,
        language: "en-US",
        page,
        sort_by: "popularity.desc",
        with_origin_country: country === "GLOBAL" ? undefined : country,
        with_genres: genreId,
      };

  const data = await tmdbFetch<TMDBMovieResponse>(endpoint, params);
  let movies = data.results.map(mapMovie);

  if (trending) {
    if (country !== "GLOBAL") {
      movies = movies.filter((movie) => movie.originCountry === country);
    }

    if (genreId) {
      // Trending endpoint does not support genre filtering directly; fallback to discover.
      const discovered = await tmdbFetch<TMDBMovieResponse>("/discover/movie", {
        include_adult: false,
        include_video: false,
        language: "en-US",
        page,
        sort_by: "popularity.desc",
        with_origin_country: country === "GLOBAL" ? undefined : country,
        with_genres: genreId,
      });
      movies = discovered.results.map(mapMovie);
    }
  }

  return movies;
}

export async function getMoviesByCountry(country: CountryCode): Promise<Movie[]> {
  return getMoviesByFilters({ country });
}
