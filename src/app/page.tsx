import Link from "next/link";
import { Hero } from "@/components/Hero";
import { MovieGrid } from "@/components/MovieGrid";
import { COUNTRY_FILTERS, discoverMovies, getMovieGenres, getTrendingMovies, type CountryFilterKey } from "@/services/tmdbService";
import { supabaseServer } from "@/lib/supabase/server";
import type { TmdbMovie } from "@/types/tmdb";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function asString(v: string | string[] | undefined) {
  if (!v) return undefined;
  return Array.isArray(v) ? v[0] : v;
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const country = (asString(sp.country) as CountryFilterKey | undefined) ?? "global";
  const trending = asString(sp.trending) === "1";
  const view = asString(sp.view);
  const genreId = Number(asString(sp.genre));
  const activeGenreId = Number.isFinite(genreId) && genreId > 0 ? genreId : undefined;

  const countryMeta = COUNTRY_FILTERS.find((c) => c.key === country) ?? COUNTRY_FILTERS[COUNTRY_FILTERS.length - 1];

  if (view === "my-list") {
    const supabase = await supabaseServer();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      return (
        <div>
          <Hero />
          <section className="mx-auto max-w-2xl px-4 pb-16">
            <div className="mt-8 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-lg font-semibold tracking-tight">My List</div>
              <div className="mt-2 text-sm text-white/60">Sign in to save titles across devices.</div>
              <Link
                href="/login"
                className="mt-5 inline-flex rounded-xl bg-gca-red px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
              >
                Sign in
              </Link>
            </div>
          </section>
        </div>
      );
    }

    const { data, error } = await supabase
      .from("my_list")
      .select("*")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return (
        <div>
          <Hero />
          <section className="mx-auto max-w-2xl px-4 pb-16">
            <div className="mt-8 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-lg font-semibold tracking-tight">My List</div>
              <div className="mt-2 text-sm text-white/60">{error.message}</div>
            </div>
          </section>
        </div>
      );
    }

    type MyListRow = {
      tmdb_id: number;
      title: string;
      poster_path: string | null;
      backdrop_path: string | null;
      release_date: string | null;
      vote_average: number | null;
      origin_country: string[] | null;
    };

    const movies: TmdbMovie[] =
      (data as unknown as MyListRow[] | null)?.map((it) => ({
        id: it.tmdb_id,
        title: it.title,
        original_title: it.title,
        overview: "",
        poster_path: it.poster_path ?? null,
        backdrop_path: it.backdrop_path ?? null,
        release_date: it.release_date ?? "",
        vote_average: it.vote_average ?? 0,
        vote_count: 0,
        origin_country: it.origin_country ?? [],
        original_language: "",
        popularity: 0,
        genre_ids: []
      })) ?? [];

    return (
      <div>
        <Hero />
        <section className="mx-auto max-w-7xl px-4 pb-16">
          <div className="mt-6 flex items-end justify-between gap-3">
            <div>
              <div className="text-lg font-semibold tracking-tight">My List</div>
              <div className="mt-1 text-sm text-white/60">Your saved titles.</div>
            </div>
            <Link href="/" className={cnChip(false)}>
              Browse
            </Link>
          </div>

          <div className="mt-6">
            {movies.length ? (
              <MovieGrid movies={movies} />
            ) : (
              <div className="rounded-2xl bg-white/5 p-6 text-sm text-white/60 ring-1 ring-white/10">
                No saved titles yet. Hover any card and tap <span className="text-white/80">My List</span>.
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  let genres = [] as Awaited<ReturnType<typeof getMovieGenres>>;
  let moviesRes: Awaited<ReturnType<typeof discoverMovies>> | Awaited<ReturnType<typeof getTrendingMovies>>;

  try {
    [genres, moviesRes] = await Promise.all([
      getMovieGenres(),
      trending
        ? getTrendingMovies({ timeWindow: "week" })
        : discoverMovies({ originCountries: countryMeta.originCountries, genreId: activeGenreId })
    ]);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load movies.";
    return (
      <div>
        <Hero />
        <section className="mx-auto max-w-2xl px-4 pb-16">
          <div className="mt-8 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="text-lg font-semibold tracking-tight">Setup required</div>
            <div className="mt-2 text-sm text-white/60">{message}</div>
            <div className="mt-4 text-sm text-white/70">
              Add <code className="text-white/80">TMDB_API_KEY</code> in your environment (see <code className="text-white/80">.env.example</code>).
            </div>
          </div>
        </section>
      </div>
    );
  }

  const baseQs = new URLSearchParams();
  if (country !== "global") baseQs.set("country", country);
  if (trending) baseQs.set("trending", "1");

  return (
    <div>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-lg font-semibold tracking-tight">
              {trending ? "Trending Now" : "Discover"}
              {countryMeta.key !== "global" ? <span className="text-white/60"> • {countryMeta.label}</span> : null}
            </div>
            <div className="mt-1 text-sm text-white/60">
              Smart filters powered by TMDB. Hover on desktop to preview trailers.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/?${(() => {
                const qs = new URLSearchParams(baseQs);
                qs.delete("genre");
                return qs.toString();
              })()}`}
              className={cnChip(!activeGenreId)}
            >
              All Genres
            </Link>
            {genres.slice(0, 10).map((g) => (
              <Link
                key={g.id}
                href={`/?${(() => {
                  const qs = new URLSearchParams(baseQs);
                  qs.set("genre", String(g.id));
                  return qs.toString();
                })()}`}
                className={cnChip(activeGenreId === g.id)}
              >
                {g.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <MovieGrid movies={moviesRes.results} countryLabel={countryMeta.key === "global" ? undefined : countryMeta.label} />
        </div>
      </section>
    </div>
  );
}

function cnChip(active: boolean) {
  return [
    "inline-flex items-center rounded-full px-3 py-2 text-xs font-semibold ring-1 transition",
    active ? "bg-gca-gold/10 text-gca-gold ring-gca-gold/35" : "bg-white/5 text-white/70 ring-white/10 hover:text-white"
  ].join(" ");
}

