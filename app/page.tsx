import FilterBar from "@/components/FilterBar";
import HeroSection from "@/components/HeroSection";
import MovieGrid from "@/components/MovieGrid";
import Navbar from "@/components/Navbar";
import {
  DEFAULT_COUNTRY,
  isCountryCode
} from "@/lib/constants/filters";
import { getGenres, getMovies } from "@/lib/services/tmdbService";

interface HomePageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

const parseSingle = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

const parseGenreId = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const countryParam = parseSingle(searchParams?.country);
  const country = countryParam && isCountryCode(countryParam) ? countryParam : DEFAULT_COUNTRY;
  const genreId = parseGenreId(parseSingle(searchParams?.genre));
  const trendingOnly = parseSingle(searchParams?.trending) === "true";

  const [genres, movies] = await Promise.all([
    getGenres(country),
    getMovies({ country, genreId, trendingOnly })
  ]);

  return (
    <>
      <Navbar />
      <HeroSection />

      <main id="movies" className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <FilterBar genres={genres} activeGenreId={genreId} trendingOnly={trendingOnly} />
        <MovieGrid movies={movies} />

        <section className="mt-10 rounded-xl border border-zinc-800 bg-zinc-950/65 p-4 text-sm text-zinc-300">
          <h2 className="text-base font-semibold text-zinc-100">Legal & No-Ads Policy</h2>
          <p className="mt-2">
            Global Cinema AI prioritizes legal streaming by embedding official YouTube trailers and
            public-domain players. The interface is intentionally ad-free and distraction-free.
          </p>
        </section>
      </main>
    </>
  );
}
