"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize, Pause, Play, Subtitles, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";

export type SubtitleCue = {
  startMs: number;
  endMs: number;
  text: string;
};

export type VideoSource =
  | { type: "file"; src: string; poster?: string }
  | { type: "youtube"; videoId: string };

export function VideoPlayer({
  source,
  className,
  cues,
  onRequestAiSubtitles
}: {
  source: VideoSource;
  className?: string;
  cues?: SubtitleCue[];
  onRequestAiSubtitles?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [nowMs, setNowMs] = useState(0);

  const activeSubtitle = useMemo(() => {
    if (!cues?.length) return null;
    const cue = cues.find((c) => nowMs >= c.startMs && nowMs <= c.endMs);
    return cue?.text ?? null;
  }, [cues, nowMs]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onTime = () => {
      const current = v.currentTime || 0;
      const dur = v.duration || 0;
      setNowMs(Math.floor(current * 1000));
      setProgress(dur > 0 ? current / dur : 0);
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, []);

  async function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) await v.play();
    else v.pause();
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  }

  function seekTo(pct: number) {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
    v.currentTime = v.duration * pct;
  }

  async function requestFullscreen() {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) {
      await v.requestFullscreen();
      return;
    }
    const webkit = (v as HTMLVideoElement & { webkitRequestFullscreen?: () => void }).webkitRequestFullscreen;
    if (webkit) webkit.call(v);
  }

  if (source.type === "youtube") {
    const src = `https://www.youtube.com/embed/${source.videoId}?autoplay=1&mute=1&controls=1&playsinline=1&rel=0`;
    return (
      <div className={cn("relative overflow-hidden rounded-xl border border-gc-border bg-black", className)}>
        <div className="aspect-video w-full">
          <iframe
            className="h-full w-full"
            src={src}
            title="YouTube player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
          <div className="rounded-full bg-black/65 px-3 py-1.5 text-xs text-white/80">
            AI Subtitles overlay available in file playback mode.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-gc-border bg-black", className)}>
      <video
        ref={videoRef}
        className="aspect-video w-full"
        src={source.src}
        poster={source.poster}
        playsInline
        muted={isMuted}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-16 flex justify-center px-4">
        {activeSubtitle ? (
          <div className="max-w-3xl rounded-lg bg-black/70 px-4 py-2 text-center text-sm font-medium text-white shadow">
            {activeSubtitle}
          </div>
        ) : null}
      </div>

      <div className="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3">
        <div
          className="h-1.5 w-full cursor-pointer rounded-full bg-white/15"
          role="slider"
          aria-label="Seek"
          aria-valuenow={Math.round(progress * 100)}
          tabIndex={0}
          onClick={(e) => {
            const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            seekTo(Math.min(1, Math.max(0, pct)));
          }}
        >
          <div className="h-full rounded-full bg-gc-red" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
              onClick={onRequestAiSubtitles}
              aria-label="Generate AI subtitles (Whisper integration placeholder)"
            >
              <Subtitles className="h-4 w-4 text-gc-gold" />
              AI Subtitles
            </button>
          </div>

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
            onClick={requestFullscreen}
            aria-label="Fullscreen"
          >
            <Maximize className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

