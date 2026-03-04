export type TmdbPagedResponse<T> = {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
};

export type TmdbMovie = {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  origin_country?: string[];
  original_language: string;
  popularity: number;
  genre_ids: number[];
};

export type TmdbGenre = {
  id: number;
  name: string;
};

export type TmdbVideo = {
  id: string;
  key: string;
  site: "YouTube" | string;
  type: "Trailer" | "Teaser" | "Clip" | "Featurette" | string;
  name: string;
  official: boolean;
};

