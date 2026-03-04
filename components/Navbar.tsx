"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Film, Menu, X } from "lucide-react";
import { useMemo, useState } from "react";

import {
  COUNTRY_FILTERS,
  DEFAULT_COUNTRY,
  isCountryCode
} from "@/lib/constants/filters";

const setOrDelete = (
  params: URLSearchParams,
  key: string,
  value: string | undefined
) => {
  if (!value) {
    params.delete(key);
    return;
  }

  params.set(key, value);
};

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const selectedCountry = useMemo(() => {
    const country = searchParams.get("country");
    return country && isCountryCode(country) ? country : DEFAULT_COUNTRY;
  }, [searchParams]);

  const createCountryHref = (country: string) => {
    const params = new URLSearchParams(searchParams.toString());
    setOrDelete(params, "country", country === DEFAULT_COUNTRY ? undefined : country);

    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-black/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-white"
        >
          <Film className="h-5 w-5 text-accentRed transition group-hover:text-accentGold" />
          <span className="bg-gradient-to-r from-accentRed via-zinc-100 to-accentGold bg-clip-text text-transparent">
            Global Cinema AI
          </span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/"
            className="rounded-md px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            Home
          </Link>
          <Link
            href="/my-list"
            className="rounded-md px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
          >
            My List
          </Link>
          <div className="ml-2 flex items-center gap-2">
            {COUNTRY_FILTERS.map((country) => {
              const isActive = selectedCountry === country.code;
              return (
                <Link
                  key={country.code}
                  href={createCountryHref(country.code)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    isActive
                      ? "border-accentRed bg-accentRed/20 text-accentGold"
                      : "border-zinc-700 bg-zinc-900/60 text-zinc-300 hover:border-accentGold/50 hover:text-white"
                  }`}
                >
                  {country.label}
                </Link>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((value) => !value)}
          className="rounded-md p-2 text-zinc-200 transition hover:bg-zinc-900 md:hidden"
          aria-label="Toggle navigation"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel border-x-0 border-b md:hidden"
          >
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4">
              <div className="flex gap-2">
                <Link href="/" className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white">
                  Home
                </Link>
                <Link
                  href="/my-list"
                  className="rounded-md bg-zinc-900 px-3 py-2 text-sm text-white"
                >
                  My List
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {COUNTRY_FILTERS.map((country) => {
                  const isActive = selectedCountry === country.code;
                  return (
                    <Link
                      key={country.code}
                      href={createCountryHref(country.code)}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                        isActive
                          ? "border-accentRed bg-accentRed/20 text-accentGold"
                          : "border-zinc-700 text-zinc-300"
                      }`}
                    >
                      {country.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
