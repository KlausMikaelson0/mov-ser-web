import "server-only";

import OpenAI from "openai";

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

interface WhisperSegment {
  id: number;
  start: number;
  end: number;
  text: string;
}

interface WhisperVerboseResponse {
  language?: string;
  segments?: WhisperSegment[];
  text: string;
}

interface SubtitleResult {
  detectedLanguage?: string;
  cues: SubtitleCue[];
}

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  return new OpenAI({ apiKey });
};

const parseTranslatedSegments = (content: string | null | undefined) => {
  if (!content) {
    return null;
  }

  try {
    const parsed = JSON.parse(content) as {
      segments?: Array<{ id: number; text: string }>;
    };

    return parsed.segments ?? null;
  } catch (error) {
    console.error("Failed to parse translated subtitle payload:", error);
    return null;
  }
};

const translateSegments = async (
  client: OpenAI,
  segments: WhisperSegment[],
  targetLanguage: string
) => {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "Translate subtitle text while preserving meaning and concise timing. Return valid JSON with shape {\"segments\":[{\"id\":number,\"text\":string}]}."
      },
      {
        role: "user",
        content: `Target language: ${targetLanguage}\nSegments: ${JSON.stringify(
          segments.map(({ id, text }) => ({ id, text }))
        )}`
      }
    ]
  });

  const translated = parseTranslatedSegments(response.choices[0]?.message.content);

  if (!translated) {
    return segments;
  }

  const translatedById = new Map(translated.map((item) => [item.id, item.text]));

  return segments.map((segment) => ({
    ...segment,
    text: translatedById.get(segment.id) ?? segment.text
  }));
};

export const generateWhisperSubtitles = async (
  audioFile: File,
  targetLanguage?: string
): Promise<SubtitleResult> => {
  const client = getOpenAIClient();

  if (!client) {
    return {
      cues: [
        {
          start: 0,
          end: 4,
          text: "OPENAI_API_KEY is not configured. AI subtitles are currently unavailable."
        }
      ]
    };
  }

  const transcription = (await client.audio.transcriptions.create({
    file: audioFile,
    model: "whisper-1",
    response_format: "verbose_json"
  })) as unknown as WhisperVerboseResponse;

  const segments =
    transcription.segments?.map((segment) => ({
      id: segment.id,
      start: segment.start,
      end: segment.end,
      text: segment.text.trim()
    })) ?? [];

  const processedSegments =
    targetLanguage && segments.length > 0
      ? await translateSegments(client, segments, targetLanguage)
      : segments;

  return {
    detectedLanguage: transcription.language,
    cues:
      processedSegments.length > 0
        ? processedSegments.map((segment) => ({
            start: segment.start,
            end: segment.end,
            text: segment.text
          }))
        : [
            {
              start: 0,
              end: 4,
              text: transcription.text || "No speech detected in this clip."
            }
          ]
  };
};
