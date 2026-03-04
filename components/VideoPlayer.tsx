"use client";

import { useMemo, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

import type { SubtitleCue } from "@/lib/types";

interface VideoPlayerProps {
  title: string;
  youtubeVideoId?: string;
  sourceUrl?: string;
  posterUrl?: string;
  aiMediaUrl?: string;
  subtitleCues?: SubtitleCue[];
  onGenerateAISubtitles?: () => Promise<SubtitleCue[] | undefined>;
}

export default function VideoPlayer({
  title,
  youtubeVideoId,
  sourceUrl,
  posterUrl,
  aiMediaUrl,
  subtitleCues = [],
  onGenerateAISubtitles,
}: VideoPlayerProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCues, setGeneratedCues] = useState<SubtitleCue[]>([]);

  const allCues = useMemo(() => [...subtitleCues, ...generatedCues], [generatedCues, subtitleCues]);
  const activeCue = allCues.at(-1);

  const handleGenerate = async () => {
    if (!onGenerateAISubtitles && !aiMediaUrl) {
      return;
    }
    setIsGenerating(true);
    try {
      let cues: SubtitleCue[] | undefined;

      if (onGenerateAISubtitles) {
        cues = await onGenerateAISubtitles();
      } else if (aiMediaUrl) {
        const response = await fetch("/api/ai-subtitles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaUrl: aiMediaUrl }),
        });

        if (!response.ok) {
          throw new Error("Subtitle generation request failed.");
        }

        const payload = (await response.json()) as { subtitles?: SubtitleCue[] };
        cues = payload.subtitles;
      }

      if (cues?.length) {
        setGeneratedCues(cues);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl shadow-black/50">
        {youtubeVideoId ? (
          <iframe
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${youtubeVideoId}?rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : sourceUrl ? (
          <video className="h-full w-full object-cover" controls playsInline poster={posterUrl}>
            <source src={sourceUrl} />
            Your browser does not support HTML5 video playback.
          </video>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-white/50">
            Video source unavailable.
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-4 pt-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex rounded-md bg-black/55 px-3 py-2 text-sm font-medium text-white">
              {activeCue?.text ??
                "AI Subtitle Overlay: Whisper-generated subtitles will appear here in real time."}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-white/60">
          Legal playback via official/public-domain sources. No ads and no pop-ups.
        </p>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={(!onGenerateAISubtitles && !aiMediaUrl) || isGenerating}
          className="inline-flex items-center gap-2 rounded-md bg-netflix-red px-3 py-2 text-xs font-semibold text-white transition hover:bg-netflix-red/85 disabled:cursor-not-allowed disabled:bg-zinc-700"
        >
          {isGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {isGenerating ? "Generating..." : "Generate AI Subtitles"}
        </button>
      </div>
    </section>
  );
}
