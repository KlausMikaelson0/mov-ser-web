export type TmdbTimeWindow = "day" | "week";

export type Movie = {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
  voteCount: number;
  originalLanguage: string;
  countryCode?: string;
};

export type MovieDetails = Movie & {
  runtime: number | null;
  genres: Array<{ id: number; name: string }>;
};

