import type { SupabaseClient, User } from "@supabase/supabase-js";

import type { Movie } from "@/lib/types/movie";

const TABLE_NAME = "my_list";

export interface MyListRow {
  id: string;
  user_id: string;
  movie_id: number;
  movie_payload: Movie;
  created_at: string;
}

export const getCurrentUser = async (client: SupabaseClient): Promise<User | null> => {
  const { data } = await client.auth.getUser();
  return data.user ?? null;
};

export const fetchMyList = async (
  client: SupabaseClient,
  userId: string
): Promise<Movie[]> => {
  const { data, error } = await client
    .from(TABLE_NAME)
    .select("movie_payload")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((item) => item.movie_payload as Movie);
};

export const isMovieSaved = async (
  client: SupabaseClient,
  userId: string,
  movieId: number
) => {
  const { data, error } = await client
    .from(TABLE_NAME)
    .select("id")
    .eq("user_id", userId)
    .eq("movie_id", movieId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data?.id);
};

export const addMovieToMyList = async (
  client: SupabaseClient,
  userId: string,
  movie: Movie
) => {
  const { error } = await client.from(TABLE_NAME).upsert(
    {
      user_id: userId,
      movie_id: movie.id,
      movie_payload: movie
    },
    { onConflict: "user_id,movie_id" }
  );

  if (error) {
    throw new Error(error.message);
  }
};

export const removeMovieFromMyList = async (
  client: SupabaseClient,
  userId: string,
  movieId: number
) => {
  const { error } = await client
    .from(TABLE_NAME)
    .delete()
    .eq("user_id", userId)
    .eq("movie_id", movieId);

  if (error) {
    throw new Error(error.message);
  }
};
