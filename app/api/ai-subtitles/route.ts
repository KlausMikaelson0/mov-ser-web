import { NextResponse } from "next/server";

import { generateWhisperSubtitles } from "@/lib/openaiWhisper";

interface AISubtitleRequest {
  mediaUrl?: string;
  language?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AISubtitleRequest;

    if (!body.mediaUrl) {
      return NextResponse.json(
        { error: "mediaUrl is required for AI subtitle generation." },
        { status: 400 },
      );
    }

    const subtitles = await generateWhisperSubtitles({
      mediaUrl: body.mediaUrl,
      language: body.language,
    });

    return NextResponse.json({
      provider: process.env.OPENAI_API_KEY ? "openai-whisper" : "placeholder",
      subtitles,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "AI subtitle generation failed.",
        detail: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
