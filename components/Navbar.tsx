"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Film, Globe2, Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";

import { COUNTRY_FILTERS } from "@/lib/constants";
import type { CountryCode, Genre } from "@/lib/types";

interface NavbarProps {
  selectedCountry: CountryCode;
  selectedGenreId?: number;
  isTrending: boolean;
  genres: Genre[];
}

function buildFilterHref({
  country,
  genreId,
  trending,
}: {
  country?: CountryCode;
  genreId?: number;
  trending?: boolean;
}): string {
  const params = new URLSearchParams();

  if (country && country !== "GLOBAL") {
    params.set("country", country);
  }

  if (genreId) {
    params.set("genre", String(genreId));
  }

  if (trending) {
    params.set("trending", "1");
  }

  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export default function Navbar({
  selectedCountry,
  selectedGenreId,
  isTrending,
  genres,
}: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 text-white">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-netflix-red/15 ring-1 ring-netflix-red/40">
            <Film className="h-5 w-5 text-netflix-red" />
          </span>
          <span className="text-sm font-semibold tracking-[0.28em] text-white/95 sm:text-base">
            GLOBAL CINEMA AI
          </span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          {COUNTRY_FILTERS.map((country) => {
            const isActive = selectedCountry === country.code;
            return (
              <Link
                key={country.code}
                href={buildFilterHref({
                  country: country.code,
                  genreId: selectedGenreId,
                  trending: isTrending,
                })}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-netflix-red text-white shadow-glow"
                    : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {country.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <form action="/" method="GET" className="flex items-center gap-2">
            {selectedCountry !== "GLOBAL" ? (
              <input type="hidden" name="country" value={selectedCountry} />
            ) : null}
            {isTrending ? <input type="hidden" name="trending" value="1" /> : null}
            <label className="sr-only" htmlFor="genre-filter">
              Filter by genre
            </label>
            <select
              id="genre-filter"
              name="genre"
              defaultValue={selectedGenreId ? String(selectedGenreId) : ""}
              onChange={(event) => event.currentTarget.form?.requestSubmit()}
              className="rounded-md border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none transition focus:border-netflix-gold/60"
            >
              <option value="">All Genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </form>

          <Link
            href={buildFilterHref({
              country: selectedCountry,
              genreId: selectedGenreId,
              trending: !isTrending,
            })}
            className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-xs font-medium transition ${
              isTrending
                ? "bg-netflix-gold text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Trending Now
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/5 text-white transition hover:bg-white/10 lg:hidden"
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {isMenuOpen ? (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="space-y-4 border-t border-white/10 bg-zinc-950/95 px-4 py-4 lg:hidden"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/60">
            <Globe2 className="h-3.5 w-3.5 text-netflix-gold" />
            Country Filters
          </div>
          <div className="flex flex-wrap gap-2">
            {COUNTRY_FILTERS.map((country) => {
              const isActive = selectedCountry === country.code;
              return (
                <Link
                  key={country.code}
                  href={buildFilterHref({
                    country: country.code,
                    genreId: selectedGenreId,
                    trending: isTrending,
                  })}
                  onClick={() => setIsMenuOpen(false)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-netflix-red text-white shadow-glow"
                      : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {country.label}
                </Link>
              );
            })}
          </div>

          <Link
            href={buildFilterHref({
              country: selectedCountry,
              genreId: selectedGenreId,
              trending: !isTrending,
            })}
            onClick={() => setIsMenuOpen(false)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
              isTrending
                ? "bg-netflix-gold text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Trending Now
          </Link>
        </motion.div>
      ) : null}
    </header>
  );
}
