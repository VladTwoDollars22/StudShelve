// POST /api/parse — one phrase (audio or text) → study tasks. See docs/PRODUCT.md.
// Accepts multipart/form-data { audio, today, tz, duration? } or JSON { text, today, tz }.
// The caller must have a Supabase session (anonymous is fine). Audio is never stored or logged.
import { NextResponse, type NextRequest } from "next/server";
import { ParseError, parsePhrase, type ParseInput } from "@/lib/parse/gemini";
import {
  AUDIO_TYPES,
  ERROR_COULDNT_HEAR,
  MAX_AUDIO_BYTES,
  MAX_AUDIO_SECONDS,
  parseContextSchema,
  parseTextRequestSchema,
  type ParseContext,
} from "@/lib/parse/schema";
import { createClient } from "@/lib/supabase/server";

function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    console.warn("[api/parse] no session:", authError?.message ?? "no claims");
    return error(401, "Session expired — reload the app and try again.");
  }

  const contentType = request.headers.get("content-type") ?? "";
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_AUDIO_BYTES + 64 * 1024) {
    return error(413, "That recording is too big — keep it under 30 seconds.");
  }

  let input: ParseInput;
  let ctx: ParseContext;

  if (contentType.startsWith("multipart/form-data")) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return error(400, ERROR_COULDNT_HEAR);
    }
    const audio = form.get("audio");
    const context = parseContextSchema.safeParse({ today: form.get("today"), tz: form.get("tz") });
    if (!context.success) return error(400, "Missing today or tz.");
    if (!(audio instanceof File) || audio.size === 0) return error(400, ERROR_COULDNT_HEAR);

    const mimeType = audio.type.split(";")[0].trim().toLowerCase();
    if (!(AUDIO_TYPES as readonly string[]).includes(mimeType)) {
      return error(415, "Unsupported audio format — use webm or mp4.");
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return error(413, "That recording is too big — keep it under 30 seconds.");
    }
    const duration = Number(form.get("duration") ?? 0);
    if (duration > MAX_AUDIO_SECONDS + 1) {
      return error(413, "That recording is too long — keep it under 30 seconds.");
    }

    input = { kind: "audio", data: Buffer.from(await audio.arrayBuffer()), mimeType };
    ctx = context.data;
  } else if (contentType.startsWith("application/json")) {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return error(400, "Invalid JSON.");
    }
    const parsed = parseTextRequestSchema.safeParse(body);
    if (!parsed.success) return error(400, parsed.error.issues[0]?.message ?? "Invalid request.");
    input = { kind: "text", text: parsed.data.text };
    ctx = { today: parsed.data.today, tz: parsed.data.tz };
  } else {
    return error(415, "Send multipart/form-data with audio or JSON with text.");
  }

  try {
    const result = await parsePhrase(input, ctx);
    return NextResponse.json(result);
  } catch (err) {
    // Log only the error, never the phrase or the audio.
    const reason = err instanceof ParseError ? err.message : (err as Error)?.message;
    console.error("[api/parse] failed:", reason);
    return error(502, ERROR_COULDNT_HEAR);
  }
}
