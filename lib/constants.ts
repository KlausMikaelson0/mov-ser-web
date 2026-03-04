import type { CountryCode, CountryFilter, Genre, Movie } from "@/lib/types";

export const COUNTRY_FILTERS: CountryFilter[] = [
  { label: "Global", code: "GLOBAL", regionLabel: "Worldwide" },
  { label: "Turkish", code: "TR", regionLabel: "Turkey" },
  { label: "Indian", code: "IN", regionLabel: "India" },
  { label: "Arabic", code: "AE", regionLabel: "Arabic Region" },
  { label: "Korean", code: "KR", regionLabel: "South Korea" },
];

export const COUNTRY_CODE_SET = new Set<CountryCode>(
  COUNTRY_FILTERS.map(({ code }) => code),
);

export const DEFAULT_COUNTRY: CountryCode = "GLOBAL";

export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w780";
export const TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";

export const HERO_BACKGROUND_VIDEO =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4";

export const LEGAL_PREVIEW_SOURCES = {
  youtubeVideoId: "aqz-KE-bpKQ", // Big Buck Bunny official sample
  videoUrl:
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
};

export const FALLBACK_GENRES: Genre[] = [
  { id: 28, name: "Action" },
  { id: 18, name: "Drama" },
  { id: 35, name: "Comedy" },
  { id: 53, name: "Thriller" },
];

export const FALLBACK_MOVIES: Movie[] = [
  {
    id: 1000001,
    title: "Global Cinema Showcase",
    overview:
      "A curated legal showcase while TMDB credentials are being configured.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-01-01",
    voteAverage: 8.4,
    originCountry: "GLOBAL",
    originalLanguage: "en",
  },
  {
    id: 1000002,
    title: "Anatolian Stories",
    overview:
      "A Turkish spotlight collection featuring licensed and public-domain reels.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2023-08-16",
    voteAverage: 7.9,
    originCountry: "TR",
    originalLanguage: "tr",
  },
  {
    id: 1000003,
    title: "Korean Spotlight",
    overview:
      "Discover fan-favorite Korean productions sourced through legal channels.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2022-05-20",
    voteAverage: 8.1,
    originCountry: "KR",
    originalLanguage: "ko",
  },
];
