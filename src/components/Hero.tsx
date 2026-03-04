"use client";

import { useMemo, useState } from "react";
import { Sparkles, Globe2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { VideoPlayer } from "@/components/VideoPlayer";

export function Hero({ className }: { className?: string }) {
  const [aiSubs, setAiSubs] = useState(false);

  const heroSrc = useMemo(() => process.env.NEXT_PUBLIC_HERO_VIDEO ?? "/hero.mp4", []);

  return (
    <section className={cn("relative overflow-hidden", className)}>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/70 to-black" />
      <div className="absolute inset-0 opacity-40 [background:radial-gradient(1200px_circle_at_15%_20%,rgba(229,9,20,0.35),transparent_60%),radial-gradient(900px_circle_at_85%_15%,rgba(212,175,55,0.22),transparent_55%)]" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 md:grid-cols-2 md:items-center md:py-14">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 ring-1 ring-white/10">
            <Sparkles className="h-4 w-4 text-gca-gold" />
            AI Subtitles (Whisper-ready) • No-Ads
          </div>

          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            Global stories.
            <span className="block bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
              Premium streaming, intelligently localized.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
            Filter by country and genre, discover what’s trending now, and overlay AI-generated subtitles for content that
            isn’t translated yet.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/70">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 ring-1 ring-white/10">
              <Globe2 className="h-4 w-4 text-white/70" />
              Legal sources: public domain + official YouTube embeds
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 ring-1 ring-white/10">
              Tailwind • Next.js App Router • Framer Motion
            </span>
          </div>
        </div>

        <div className="relative z-10">
          <VideoPlayer
            src={heroSrc}
            autoPlay
            muted
            loop
            aiSubtitlesEnabled={aiSubs}
            aiSubtitles={[
              { startMs: 250, endMs: 2500, text: "AI Subtitles overlay placeholder (Whisper → VTT)" },
              { startMs: 2600, endMs: 5200, text: "Hook into /api/ai/subtitles to generate captions." }
            ]}
            onToggleAiSubtitles={setAiSubs}
          />
          <div className="mt-3 text-xs text-white/55">
            Add a real hero background video at <code className="text-white/70">public/hero.mp4</code> or set{" "}
            <code className="text-white/70">NEXT_PUBLIC_HERO_VIDEO</code>.
          </div>
        </div>
      </div>
    </section>
  );
}

