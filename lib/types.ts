export type CountryCode = "GLOBAL" | "TR" | "IN" | "AE" | "KR";

export interface CountryFilter {
  label: string;
  code: CountryCode;
  regionLabel: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  originCountry: CountryCode;
  originalLanguage: string;
}

export interface MovieFilterOptions {
  country?: CountryCode;
  genreId?: number;
  trending?: boolean;
  page?: number;
}

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}
