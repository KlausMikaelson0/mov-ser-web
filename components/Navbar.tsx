"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Bookmark, Globe, Search } from "lucide-react";
import { cn } from "@/lib/cn";

const COUNTRIES = [
  { label: "Turkish", code: "TR" },
  { label: "Indian", code: "IN" },
  { label: "Arabic", code: "AE" },
  { label: "Korean", code: "KR" },
  { label: "Global", code: "GLOBAL" }
] as const;

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-gc-border bg-black/70 backdrop-blur supports-[backdrop-filter]:bg-black/50">
      <div className="gc-container">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="relative grid h-9 w-9 place-items-center rounded-md bg-gc-panel shadow-glowRed">
              <Globe className="h-5 w-5 text-gc-gold" aria-hidden="true" />
              <span className="sr-only">Global Cinema AI</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide">
                <span className="text-white">Global</span>{" "}
                <span className="text-gc-red">Cinema</span>{" "}
                <span className="text-gc-gold">AI</span>
              </div>
              <div className="text-xs text-gc-muted">No-ads. Smart discovery.</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Country Filters">
            {COUNTRIES.map((c) => {
              const href = c.code === "GLOBAL" ? "/" : `/country/${c.code}`;
              const isActive =
                c.code === "GLOBAL" ? pathname === "/" : pathname?.startsWith(`/country/${c.code}`);

              return (
                <Link
                  key={c.code}
                  href={href}
                  className={cn(
                    "relative rounded-full px-3 py-1.5 text-sm font-medium text-white/80 transition hover:text-white",
                    isActive && "text-white"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="country-pill"
                      className="absolute inset-0 rounded-full bg-white/10"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative">{c.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gc-border bg-gc-panel/60 text-white/80 transition hover:bg-gc-panel hover:text-white"
              aria-label="Search (coming soon)"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gc-border bg-gc-panel/60 text-white/80 transition hover:bg-gc-panel hover:text-white"
              aria-label="My List (Supabase auth coming soon)"
            >
              <Bookmark className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="pb-3 md:hidden">
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {COUNTRIES.map((c) => {
              const href = c.code === "GLOBAL" ? "/" : `/country/${c.code}`;
              const isActive =
                c.code === "GLOBAL" ? pathname === "/" : pathname?.startsWith(`/country/${c.code}`);

              return (
                <Link
                  key={c.code}
                  href={href}
                  className={cn(
                    "shrink-0 rounded-full border border-gc-border bg-gc-panel/40 px-3 py-1.5 text-sm font-medium text-white/80",
                    isActive && "border-white/20 bg-white/10 text-white"
                  )}
                >
                  {c.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}

