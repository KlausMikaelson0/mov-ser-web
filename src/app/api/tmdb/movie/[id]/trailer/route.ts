import { getMovieVideos } from "@/services/tmdbService";

export const runtime = "nodejs";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const movieId = Number(id);
  if (!Number.isFinite(movieId)) {
    return Response.json({ youtubeKey: null }, { status: 400 });
  }

  const videos = await getMovieVideos(movieId);
  const best =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ??
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    videos.find((v) => v.site === "YouTube");

  return Response.json({ youtubeKey: best?.key ?? null }, { headers: { "cache-control": "no-store" } });
}

