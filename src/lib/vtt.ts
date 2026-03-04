import type { SubtitleCue } from "@/components/VideoPlayer";

function parseTimeToMs(t: string) {
  const m = t.trim().match(/^(\d{2}):(\d{2}):(\d{2})\.(\d{3})$/);
  if (!m) return null;
  const [, hh, mm, ss, ms] = m;
  return (
    Number(hh) * 60 * 60 * 1000 +
    Number(mm) * 60 * 1000 +
    Number(ss) * 1000 +
    Number(ms)
  );
}

export function vttToCues(vtt: string): SubtitleCue[] {
  const lines = vtt.replace(/\r/g, "").split("\n");
  const cues: SubtitleCue[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    i++;

    if (!line || line === "WEBVTT") continue;
    if (line.includes("-->")) {
      const [a, bRaw] = line.split("-->");
      const b = bRaw?.trim().split(" ")[0] ?? "";
      const startMs = parseTimeToMs(a.trim());
      const endMs = parseTimeToMs(b.trim());
      if (startMs === null || endMs === null) continue;

      const text: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        text.push(lines[i]);
        i++;
      }

      cues.push({ startMs, endMs, text: text.join("\n").trim() });
    }
  }

  return cues.filter((c) => c.text.length > 0);
}

