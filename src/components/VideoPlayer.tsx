"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX, Subtitles } from "lucide-react";
import { cn } from "@/lib/cn";

export type SubtitleCue = { startMs: number; endMs: number; text: string };

type Html5Props = {
  variant?: "html5";
  src: string;
  poster?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  className?: string;
  aiSubtitles?: SubtitleCue[];
  aiSubtitlesEnabled?: boolean;
  onToggleAiSubtitles?: (enabled: boolean) => void;
};

type YoutubeProps = {
  variant: "youtube";
  youtubeId: string;
  className?: string;
  aiSubtitlesEnabled?: boolean;
  onToggleAiSubtitles?: (enabled: boolean) => void;
};

type Props = Html5Props | YoutubeProps;

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function VideoPlayer(props: Props) {
  if (props.variant === "youtube") {
    return <YoutubeVideoPlayer {...props} />;
  }

  return <Html5VideoPlayer {...props} />;
}

function YoutubeVideoPlayer(props: YoutubeProps) {
  const aiEnabled = props.aiSubtitlesEnabled ?? false;

  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-black ring-1 ring-white/10", props.className)}>
      <div className="aspect-video w-full">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${props.youtubeId}?autoplay=1&mute=1&controls=1&modestbranding=1&rel=0&playsinline=1`}
          title="Video player"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <button
        type="button"
        onClick={() => props.onToggleAiSubtitles?.(!aiEnabled)}
        className={cn(
          "absolute right-3 top-3 inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ring-1 transition",
          aiEnabled ? "bg-gca-gold/10 text-gca-gold ring-gca-gold/35" : "bg-black/60 text-white/80 ring-white/15"
        )}
      >
        <Subtitles className="h-4 w-4" />
        AI Subtitles
      </button>
    </div>
  );
}

function Html5VideoPlayer(props: Html5Props) {
  const aiEnabled = props.aiSubtitlesEnabled ?? false;

  const vref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(Boolean(props.autoPlay));
  const [muted, setMuted] = useState(Boolean(props.muted ?? true));
  const [t, setT] = useState(0);
  const [duration, setDuration] = useState(0);

  const activeCue = useMemo(() => {
    if (!aiEnabled || !props.aiSubtitles?.length) return null;
    const ms = t * 1000;
    return props.aiSubtitles.find((c) => ms >= c.startMs && ms <= c.endMs) ?? null;
  }, [aiEnabled, props.aiSubtitles, t]);

  useEffect(() => {
    const el = vref.current;
    if (!el) return;

    const onTime = () => setT(el.currentTime || 0);
    const onDur = () => setDuration(el.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    el.addEventListener("timeupdate", onTime);
    el.addEventListener("durationchange", onDur);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("durationchange", onDur);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, []);

  useEffect(() => {
    const el = vref.current;
    if (!el) return;
    el.muted = muted;
  }, [muted]);

  const togglePlay = async () => {
    const el = vref.current;
    if (!el) return;
    if (el.paused) await el.play();
    else el.pause();
  };

  const seek = (nextSeconds: number) => {
    const el = vref.current;
    if (!el) return;
    el.currentTime = Math.min(Math.max(nextSeconds, 0), duration || nextSeconds);
  };

  const progress = duration > 0 ? (t / duration) * 100 : 0;

  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-black ring-1 ring-white/10", props.className)}>
      <video
        ref={vref}
        className="aspect-video w-full object-cover"
        src={props.src}
        poster={props.poster}
        autoPlay={props.autoPlay}
        muted={muted}
        loop={props.loop}
        playsInline
      />

      {activeCue ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-center px-4">
          <div className="max-w-3xl rounded-lg bg-black/70 px-4 py-2 text-center text-sm font-medium text-white ring-1 ring-white/10">
            {activeCue.text}
          </div>
        </div>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/15"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/15"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => props.onToggleAiSubtitles?.(!aiEnabled)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ring-1 transition",
              aiEnabled ? "bg-gca-gold/10 text-gca-gold ring-gca-gold/35" : "bg-white/10 text-white ring-white/15"
            )}
          >
            <Subtitles className="h-4 w-4" />
            AI Subtitles
          </button>

          <div className="ml-auto hidden items-center gap-2 text-xs text-white/75 sm:flex">
            <span>{formatTime(t)}</span>
            <span className="text-white/30">/</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <input
          aria-label="Seek"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={t}
          onChange={(e) => seek(Number(e.target.value))}
          className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15"
          style={{
            background: `linear-gradient(to right, rgba(229,9,20,0.95) ${progress}%, rgba(255,255,255,0.18) ${progress}%)`
          }}
        />
      </div>
    </div>
  );
}

