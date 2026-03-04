"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Menu, X, Flame, Bookmark } from "lucide-react";
import { cn } from "@/lib/cn";
import { COUNTRY_FILTERS, type CountryFilterKey } from "@/services/tmdbService";

function buildHref(pathname: string, sp: URLSearchParams, patch: Record<string, string | null>) {
  const next = new URLSearchParams(sp);
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) next.delete(k);
    else next.set(k, v);
  }
  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function Navbar() {
  const pathname = usePathname();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);

  const activeCountry = (sp.get("country") as CountryFilterKey | null) ?? "global";
  const trending = sp.get("trending") === "1";

  const countryLinks = useMemo(() => {
    return COUNTRY_FILTERS.map((c) => ({
      ...c,
      href: buildHref(pathname, sp, { country: c.key === "global" ? null : c.key, trending: null, page: null }),
      active: activeCountry === c.key
    }));
  }, [activeCountry, pathname, sp]);

  const trendingHref = useMemo(() => {
    return buildHref(pathname, sp, {
      trending: trending ? null : "1",
      page: null
    });
  }, [pathname, sp, trending]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="group flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/5 ring-1 ring-white/10">
            <span className="h-2.5 w-2.5 rounded-full bg-gca-red shadow-[0_0_24px_rgba(229,9,20,0.55)]" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide text-white">Global Cinema AI</div>
            <div className="text-xs text-white/60 group-hover:text-white/70">No-ads • Premium dark</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <div className="flex items-center gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/10">
            {countryLinks.map((c) => (
              <Link
                key={c.key}
                href={c.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition",
                  c.active ? "bg-gca-red text-white shadow-glow" : "text-white/70 hover:text-white"
                )}
              >
                {c.label}
              </Link>
            ))}
          </div>

          <Link
            href={trendingHref}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium ring-1 transition",
              trending
                ? "bg-gca-gold/10 text-gca-gold ring-gca-gold/35"
                : "bg-white/5 text-white/70 ring-white/10 hover:text-white"
            )}
          >
            <Flame className="h-4 w-4" />
            Trending
          </Link>

          <Link
            href={buildHref(pathname, sp, { view: "my-list" })}
            className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 text-xs font-medium text-white/70 ring-1 ring-white/10 transition hover:text-white"
          >
            <Bookmark className="h-4 w-4" />
            My List
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-md bg-white/5 p-2 text-white/80 ring-1 ring-white/10 transition hover:text-white md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-white/10 bg-black/90 px-4 py-4 backdrop-blur md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {countryLinks.map((c) => (
              <Link
                key={c.key}
                href={c.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium ring-1 transition",
                  c.active ? "bg-gca-red text-white ring-gca-red/50" : "bg-white/5 text-white/75 ring-white/10"
                )}
              >
                {c.label}
              </Link>
            ))}
            <Link
              href={trendingHref}
              onClick={() => setOpen(false)}
              className={cn(
                "col-span-2 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ring-1 transition",
                trending ? "bg-gca-gold/10 text-gca-gold ring-gca-gold/35" : "bg-white/5 text-white/75 ring-white/10"
              )}
            >
              <Flame className="h-4 w-4" />
              Trending
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

