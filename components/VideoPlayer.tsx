"use client";

import { Languages, Loader2, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";

interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

interface VideoPlayerProps {
  title: string;
  youtubeVideoId?: string;
  publicDomainSrc?: string;
}

const FALLBACK_PUBLIC_DOMAIN_CLIP =
  process.env.NEXT_PUBLIC_PUBLIC_DOMAIN_VIDEO_URL ||
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4";

export default function VideoPlayer({
  title,
  youtubeVideoId,
  publicDomainSrc
}: VideoPlayerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cues, setCues] = useState<SubtitleCue[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("en");

  const subtitleText = useMemo(() => {
    if (cues.length === 0) {
      return "AI subtitles will appear here. Upload a short audio clip to generate Whisper subtitles.";
    }

    return cues
      .slice(0, 2)
      .map((cue) => cue.text)
      .join(" ");
  }, [cues]);

  const generateSubtitles = async (file: File) => {
    setIsGenerating(true);
    try {
      const formData = new FormData();
      formData.append("audio", file);
      formData.append("targetLanguage", targetLanguage);

      const response = await fetch("/api/subtitles", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error("Subtitle generation failed");
      }

      const payload = (await response.json()) as { cues?: SubtitleCue[] };
      setCues(payload.cues ?? []);
    } catch (error) {
      console.error(error);
      setCues([
        {
          start: 0,
          end: 5,
          text: "Unable to generate subtitles for this clip. Please retry."
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-video overflow-hidden rounded-xl border border-zinc-700 bg-black">
        {youtubeVideoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            src={publicDomainSrc ?? FALLBACK_PUBLIC_DOMAIN_CLIP}
            controls
            autoPlay
            playsInline
            className="h-full w-full"
          />
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-4 pb-3 pt-10">
          <div className="mx-auto max-w-4xl rounded-md border border-zinc-700/70 bg-black/70 px-3 py-2 text-center text-sm text-zinc-100 shadow-lg">
            <span className="text-accentGold">AI Subtitles:</span> {subtitleText}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-300 md:flex-row md:items-center md:justify-between">
        <p>
          Legal strategy: stream official YouTube trailers where available, otherwise fallback to
          public-domain sample players.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-2 py-1">
            <Languages className="h-3.5 w-3.5 text-accentGold" />
            <select
              value={targetLanguage}
              onChange={(event) => setTargetLanguage(event.target.value)}
              className="bg-transparent text-xs text-zinc-100 outline-none"
            >
              <option value="en">EN</option>
              <option value="tr">TR</option>
              <option value="ar">AR</option>
              <option value="hi">HI</option>
              <option value="ko">KO</option>
            </select>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                void generateSubtitles(file);
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isGenerating}
            className="inline-flex items-center gap-1 rounded-md border border-accentRed/60 bg-accentRed/10 px-2 py-1 text-zinc-100 transition hover:bg-accentRed/20 disabled:opacity-70"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generating
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" />
                AI Subtitle Clip
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
