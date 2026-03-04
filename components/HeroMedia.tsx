"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export function HeroMedia({
  youtubeVideoId,
  backdropUrl
}: {
  youtubeVideoId: string | null;
  backdropUrl: string | null;
}) {
  const ytSrc = youtubeVideoId
    ? `https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${youtubeVideoId}&rel=0&modestbranding=1`
    : null;

  return (
    <div className="absolute inset-0">
      {ytSrc ? (
        <motion.iframe
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className={cn(
            "absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2",
            "pointer-events-none"
          )}
          src={ytSrc}
          title="Featured trailer"
          allow="autoplay; encrypted-media; picture-in-picture"
        />
      ) : backdropUrl ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backdropUrl})` }}
          aria-hidden="true"
        />
      ) : (
        <div className="absolute inset-0 bg-gc-panel2" aria-hidden="true" />
      )}

      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/5" />
    </div>
  );
}

