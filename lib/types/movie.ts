export type CountryCode = "TR" | "IN" | "SA" | "KR" | "GLOBAL";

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
  rating: number;
  releaseDate: string;
  originalLanguage: string;
  genreIds: number[];
  countryCode: CountryCode;
  trailerYouTubeId?: string;
}

export interface MovieFilters {
  country: CountryCode;
  genreId?: number;
  trendingOnly?: boolean;
  page?: number;
}
