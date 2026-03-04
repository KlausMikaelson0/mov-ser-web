import { NextResponse } from "next/server";

import { generateWhisperSubtitles } from "@/lib/services/whisperService";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");
    const targetLanguage = formData.get("targetLanguage");

    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: "Missing audio file. Send multipart/form-data with `audio`." },
        { status: 400 }
      );
    }

    const subtitles = await generateWhisperSubtitles(
      audio,
      typeof targetLanguage === "string" ? targetLanguage : undefined
    );

    return NextResponse.json(subtitles);
  } catch (error) {
    console.error("Subtitles API error:", error);
    return NextResponse.json(
      { error: "Unable to generate subtitles right now." },
      { status: 500 }
    );
  }
}
