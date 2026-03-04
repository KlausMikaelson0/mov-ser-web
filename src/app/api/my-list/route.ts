import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

type MyListItemInsert = {
  tmdb_id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  origin_country: string[];
};

export async function GET() {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return Response.json({ items: [] }, { status: 401 });

  const { data, error } = await supabase
    .from("my_list")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) return new Response(error.message, { status: 500 });
  return Response.json({ items: data ?? [] });
}

export async function POST(req: Request) {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return new Response("Unauthorized", { status: 401 });

  const body = (await req.json()) as Partial<MyListItemInsert>;
  if (!body.tmdb_id || !body.title) return new Response("Invalid payload", { status: 400 });

  const payload: MyListItemInsert & { user_id: string } = {
    user_id: auth.user.id,
    tmdb_id: Number(body.tmdb_id),
    title: String(body.title),
    poster_path: body.poster_path ?? null,
    backdrop_path: body.backdrop_path ?? null,
    release_date: body.release_date ? String(body.release_date) : "",
    vote_average: Number(body.vote_average ?? 0),
    origin_country: Array.isArray(body.origin_country) ? body.origin_country.map(String) : []
  };

  const { error } = await supabase.from("my_list").upsert(payload, { onConflict: "user_id,tmdb_id" });
  if (error) return new Response(error.message, { status: 500 });

  return Response.json({ ok: true });
}

