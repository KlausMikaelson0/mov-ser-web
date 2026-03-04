import { NextResponse } from "next/server";
import { transcribeToCues } from "@/lib/ai/whisper";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 415 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const language = typeof form.get("language") === "string" ? (form.get("language") as string) : undefined;
  const prompt = typeof form.get("prompt") === "string" ? (form.get("prompt") as string) : undefined;

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing 'file' upload" }, { status: 400 });
  }

  if (file.size <= 0) {
    return NextResponse.json({ error: "Empty file" }, { status: 400 });
  }

  const { text, cues } = await transcribeToCues({ file, language, prompt });
  return NextResponse.json({ text, cues });
}

