import "server-only";

import type { SubtitleCue } from "@/lib/types";

interface WhisperSegment {
  start: number;
  end: number;
  text: string;
}

interface WhisperResponse {
  text?: string;
  segments?: WhisperSegment[];
}

interface GenerateWhisperSubtitlesInput {
  mediaUrl: string;
  language?: string;
}

export async function generateWhisperSubtitles({
  mediaUrl,
  language,
}: GenerateWhisperSubtitlesInput): Promise<SubtitleCue[]> {
  if (!process.env.OPENAI_API_KEY) {
    // Placeholder path for environments without credentials.
    return [
      {
        start: 0,
        end: 5,
        text: "AI subtitles are ready once OPENAI_API_KEY is configured.",
      },
    ];
  }

  const mediaResponse = await fetch(mediaUrl, {
    cache: "no-store",
  });

  if (!mediaResponse.ok) {
    throw new Error("Failed to download media for Whisper transcription.");
  }

  const mediaBuffer = await mediaResponse.arrayBuffer();
  const contentType = mediaResponse.headers.get("content-type") ?? "audio/mp4";
  const extension = contentType.includes("mpeg") ? "mp3" : "mp4";
  const mediaFile = new File([mediaBuffer], `source.${extension}`, { type: contentType });

  const body = new FormData();
  body.append("file", mediaFile);
  body.append("model", "whisper-1");
  body.append("response_format", "verbose_json");

  if (language) {
    body.append("language", language);
  }

  const openAIResponse = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body,
    cache: "no-store",
  });

  if (!openAIResponse.ok) {
    const payload = await openAIResponse.text();
    throw new Error(`Whisper transcription failed: ${payload}`);
  }

  const data = (await openAIResponse.json()) as WhisperResponse;
  const segments = data.segments ?? [];

  if (segments.length > 0) {
    return segments.map((segment) => ({
      start: segment.start,
      end: segment.end,
      text: segment.text.trim(),
    }));
  }

  if (data.text) {
    return [
      {
        start: 0,
        end: Math.max(5, data.text.length / 8),
        text: data.text.trim(),
      },
    ];
  }

  return [];
}
