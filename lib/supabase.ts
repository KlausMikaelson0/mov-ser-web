import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface MyListItem {
  id: string;
  user_id: string;
  movie_id: number;
  created_at: string;
}

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return { url, anonKey };
}

export function createSupabaseBrowserClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

export async function addMovieToMyList(
  client: SupabaseClient,
  userId: string,
  movieId: number,
): Promise<void> {
  const { error } = await client.from("my_list").insert({
    user_id: userId,
    movie_id: movieId,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function removeMovieFromMyList(
  client: SupabaseClient,
  userId: string,
  movieId: number,
): Promise<void> {
  const { error } = await client
    .from("my_list")
    .delete()
    .eq("user_id", userId)
    .eq("movie_id", movieId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getMyList(
  client: SupabaseClient,
  userId: string,
): Promise<MyListItem[]> {
  const { data, error } = await client
    .from("my_list")
    .select("id, user_id, movie_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as MyListItem[]) ?? [];
}
