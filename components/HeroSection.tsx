import { PlayCircle } from "lucide-react";

const HERO_VIDEO_URL =
  process.env.NEXT_PUBLIC_PUBLIC_DOMAIN_VIDEO_URL ||
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export default function HeroSection() {
  return (
    <section className="relative h-[70vh] min-h-[460px] w-full overflow-hidden border-b border-zinc-900">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src={HERO_VIDEO_URL} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/55 to-black/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/20" />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-4 pb-16 md:px-6">
        <p className="mb-2 text-xs uppercase tracking-[0.24em] text-accentGold/90">
          AI Curated Legal Streaming
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white md:text-6xl">
          Discover Turkish, Indian, Arabic, Korean, and Global Cinema in One Place
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-zinc-300 md:text-base">
          Global Cinema AI blends TMDB-powered discovery, public-domain legal embeds, and
          Whisper-based subtitle generation into a premium, no-ads experience.
        </p>
        <a
          href="#movies"
          className="mt-7 inline-flex w-fit items-center gap-2 rounded-md bg-accentRed px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
        >
          <PlayCircle className="h-4 w-4" />
          Explore Trending Titles
        </a>
      </div>
    </section>
  );
}
