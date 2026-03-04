import "server-only";

export type WhisperCue = { startMs: number; endMs: number; text: string };

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}. Add it to .env.local (see .env.example).`);
  return value;
}

type WhisperVerboseJson = {
  text?: string;
  segments?: Array<{
    id: number;
    start: number;
    end: number;
    text: string;
  }>;
};

export async function transcribeToCues(args: {
  file: File;
  language?: string;
  prompt?: string;
}): Promise<{ text: string; cues: WhisperCue[] }> {
  const apiKey = requireEnv("OPENAI_API_KEY");
  const form = new FormData();
  form.set("model", "whisper-1");
  form.set("response_format", "verbose_json");
  form.set("temperature", "0");
  form.set("file", args.file);
  if (args.language) form.set("language", args.language);
  if (args.prompt) form.set("prompt", args.prompt);

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
    body: form
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenAI Whisper request failed (${res.status})${text ? `: ${text}` : ""}`);
  }

  const data = (await res.json()) as WhisperVerboseJson;
  const segments = data.segments ?? [];
  const cues: WhisperCue[] = segments
    .map((s) => ({
      startMs: Math.max(0, Math.floor(s.start * 1000)),
      endMs: Math.max(0, Math.floor(s.end * 1000)),
      text: (s.text ?? "").trim()
    }))
    .filter((c) => c.text.length > 0 && c.endMs > c.startMs);

  return { text: (data.text ?? "").trim(), cues };
}

