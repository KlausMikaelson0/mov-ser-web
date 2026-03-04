import "server-only";

import {
  COUNTRY_TO_LANGUAGE,
  DEFAULT_COUNTRY
} from "@/lib/constants/filters";
import type { CountryCode, Genre, Movie, MovieFilters } from "@/lib/types/movie";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const REVALIDATE_SECONDS = 1800;

interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  original_language: string;
  genre_ids: number[];
}

interface TMDBGenreResponse {
  genres: Genre[];
}

interface TMDBVideo {
  key: string;
  site: string;
  type: string;
  official: boolean;
}

interface TMDBVideoResponse {
  results: TMDBVideo[];
}

interface TMDBListResponse<T> {
  results: T[];
}

const FALLBACK_GENRES: Genre[] = [
  { id: 28, name: "Action" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 53, name: "Thriller" },
  { id: 10749, name: "Romance" }
];

const FALLBACK_MOVIES: Movie[] = [
  {
    id: 900001,
    title: "Public Domain Noir",
    overview:
      "A stylish, legally embeddable public-domain classic restored for modern streaming.",
    posterPath: null,
    backdropPath: null,
    rating: 7.8,
    releaseDate: "1945-10-01",
    originalLanguage: "en",
    genreIds: [18, 53],
    countryCode: "GLOBAL"
  },
  {
    id: 900002,
    title: "Anatolian Dreams",
    overview:
      "A heartfelt Turkish indie drama presented with AI-powered subtitle support.",
    posterPath: null,
    backdropPath: null,
    rating: 8.1,
    releaseDate: "2021-03-18",
    originalLanguage: "tr",
    genreIds: [18],
    countryCode: "TR"
  },
  {
    id: 900003,
    title: "Seoul Midnight",
    overview:
      "A neon-soaked Korean thriller with immersive legal streaming integrations.",
    posterPath: null,
    backdropPath: null,
    rating: 7.5,
    releaseDate: "2020-09-10",
    originalLanguage: "ko",
    genreIds: [53, 28],
    countryCode: "KR"
  }
];

const getApiKey = () => process.env.TMDB_API_KEY;

const buildTmdbUrl = (
  endpoint: string,
  params: Record<string, string | number | boolean | undefined>
) => {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  const apiKey = getApiKey();

  if (!apiKey) {
    return null;
  }

  url.searchParams.set("api_key", apiKey);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined) {
      return;
    }

    url.searchParams.set(key, String(value));
  });

  return url.toString();
};

const tmdbFetch = async <T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined>,
  fallback: T
): Promise<T> => {
  const url = buildTmdbUrl(endpoint, params);

  if (!url) {
    return fallback;
  }

  const response = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS }
  });

  if (!response.ok) {
    console.error(`TMDB request failed (${response.status}): ${endpoint}`);
    return fallback;
  }

  return (await response.json()) as T;
};

const mapMovie = (movie: TMDBMovie, country: CountryCode): Movie => ({
  id: movie.id,
  title: movie.title,
  overview: movie.overview,
  posterPath: movie.poster_path,
  backdropPath: movie.backdrop_path,
  rating: Number(movie.vote_average.toFixed(1)),
  releaseDate: movie.release_date,
  originalLanguage: movie.original_language,
  genreIds: movie.genre_ids,
  countryCode: country
});

const extractTrailerKey = (videos: TMDBVideo[]): string | undefined => {
  const officialTrailer = videos.find(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      video.official === true
  );

  if (officialTrailer) {
    return officialTrailer.key;
  }

  return videos.find((video) => video.site === "YouTube")?.key;
};

const getTrailerYouTubeId = async (movieId: number) => {
  const videoData = await tmdbFetch<TMDBVideoResponse>(
    `/movie/${movieId}/videos`,
    { language: "en-US" },
    { results: [] }
  );

  return extractTrailerKey(videoData.results);
};

const applyTrendingFilters = (
  movies: TMDBMovie[],
  country: CountryCode,
  genreId?: number
) => {
  const mappedLanguage = COUNTRY_TO_LANGUAGE[country];

  return movies.filter((movie) => {
    const countryMatches = mappedLanguage
      ? movie.original_language === mappedLanguage
      : true;
    const genreMatches = genreId ? movie.genre_ids.includes(genreId) : true;

    return countryMatches && genreMatches;
  });
};

export const getMovies = async ({
  country = DEFAULT_COUNTRY,
  genreId,
  trendingOnly = false,
  page = 1
}: MovieFilters): Promise<Movie[]> => {
  if (!getApiKey()) {
    return FALLBACK_MOVIES.filter((movie) => {
      const countryMatches = country === "GLOBAL" || movie.countryCode === country;
      const genreMatches = genreId ? movie.genreIds.includes(genreId) : true;
      return countryMatches && genreMatches;
    });
  }

  const languageCode = COUNTRY_TO_LANGUAGE[country];
  const endpoint = trendingOnly ? "/trending/movie/week" : "/discover/movie";

  const response = await tmdbFetch<TMDBListResponse<TMDBMovie>>(
    endpoint,
    trendingOnly
      ? {
          page
        }
      : {
          include_adult: false,
          include_video: false,
          sort_by: "popularity.desc",
          page,
          with_genres: genreId,
          with_original_language: languageCode,
          with_origin_country: country === "GLOBAL" ? undefined : country,
          region: country === "GLOBAL" ? undefined : country
        },
    { results: [] }
  );

  const filtered = trendingOnly
    ? applyTrendingFilters(response.results, country, genreId)
    : response.results;

  const movies = filtered.slice(0, 18).map((movie) => mapMovie(movie, country));

  const moviesWithTrailers = await Promise.all(
    movies.map(async (movie) => {
      const trailerYouTubeId = await getTrailerYouTubeId(movie.id);
      return { ...movie, trailerYouTubeId };
    })
  );

  return moviesWithTrailers;
};

export const getGenres = async (country: CountryCode = DEFAULT_COUNTRY) => {
  const languageCode = COUNTRY_TO_LANGUAGE[country] ?? "en";

  const response = await tmdbFetch<TMDBGenreResponse>(
    "/genre/movie/list",
    { language: languageCode },
    { genres: FALLBACK_GENRES }
  );

  return response.genres;
};

