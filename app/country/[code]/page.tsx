import { MovieGrid } from "@/components/MovieGrid";
import { discoverMovies } from "@/lib/tmdbService";

const COUNTRY_LABELS: Record<string, string> = {
  TR: "Turkish",
  IN: "Indian",
  AE: "Arabic",
  KR: "Korean"
};

export default async function CountryPage({ params }: { params: { code: string } }) {
  const code = params.code?.toUpperCase();
  const label = COUNTRY_LABELS[code] ?? code;

  const movies = await discoverMovies({ originCountry: code, page: 1 });

  return (
    <div className="gc-container pb-12 pt-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">{label} Cinema</h1>
        <p className="mt-1 text-sm text-gc-muted">
          Smart filtering by country via TMDB Discover API (origin country: {code}).
        </p>
      </div>

      <MovieGrid movies={movies.results} />
    </div>
  );
}

