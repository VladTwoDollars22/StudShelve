// Browser-side calls to POST /api/parse. Sends the device's today + time zone.
import { deviceTimeZone, todayIso } from "@/lib/dates";
import { ERROR_COULDNT_HEAR, type ParseResult } from "./schema";

export class ParseRequestError extends Error {}

async function handle(res: Response): Promise<ParseResult> {
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    // fall through
  }
  if (!res.ok) {
    const message = (body as { error?: string } | null)?.error;
    throw new ParseRequestError(message || ERROR_COULDNT_HEAR);
  }
  return body as ParseResult;
}

function context() {
  const tz = deviceTimeZone();
  return { today: todayIso(tz), tz };
}

export async function parseText(text: string): Promise<ParseResult> {
  try {
    const res = await fetch("/api/parse", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, ...context() }),
    });
    return await handle(res);
  } catch (err) {
    if (err instanceof ParseRequestError) throw err;
    throw new ParseRequestError("No connection — check your internet and try again.");
  }
}

export async function parseAudio(audio: Blob, durationSec: number): Promise<ParseResult> {
  const { today, tz } = context();
  const form = new FormData();
  const ext = audio.type.includes("mp4") ? "m4a" : "webm";
  form.append("audio", new File([audio], `phrase.${ext}`, { type: audio.type }));
  form.append("today", today);
  form.append("tz", tz);
  form.append("duration", durationSec.toFixed(1));
  try {
    const res = await fetch("/api/parse", { method: "POST", body: form });
    return await handle(res);
  } catch (err) {
    if (err instanceof ParseRequestError) throw err;
    throw new ParseRequestError("No connection — check your internet and try again.");
  }
}
