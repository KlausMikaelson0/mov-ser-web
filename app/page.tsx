import { Hero } from "@/components/Hero";
import { MovieGrid } from "@/components/MovieGrid";
import { getTrendingMovies } from "@/lib/tmdbService";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trending = await getTrendingMovies({ timeWindow: "week", page: 1 });

  return (
    <div className="pb-12">
      <Hero />
      <section id="trending" className="gc-container mt-8 scroll-mt-24">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Trending Now</h2>
            <p className="text-sm text-gc-muted">The most talked-about titles across Global Cinema AI.</p>
          </div>
        </div>
        <MovieGrid movies={trending.results} />
      </section>
    </div>
  );
}

