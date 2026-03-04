export const runtime = "nodejs";

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return new Response("Missing OPENAI_API_KEY", { status: 501 });

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return new Response("Expected multipart/form-data with field 'audio'", { status: 400 });
  }

  const form = await req.formData();
  const file = form.get("audio");
  const language = (form.get("language") ?? "en").toString();

  if (!(file instanceof File)) return new Response("Missing 'audio' file", { status: 400 });

  const upstream = new FormData();
  upstream.set("file", file, file.name || "audio.wav");
  upstream.set("model", "whisper-1");
  upstream.set("response_format", "vtt");
  upstream.set("language", language);

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
    body: upstream
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return new Response(text || res.statusText, { status: res.status });
  }

  const vtt = await res.text();
  return new Response(vtt, {
    headers: {
      "content-type": "text/vtt; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

