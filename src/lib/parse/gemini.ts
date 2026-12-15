// Server-only: turns one spoken or typed phrase into study tasks with Gemini.
// Never import this file from a Client Component (it reads GEMINI_API_KEY).
// Audio is sent inline and never written anywhere; Gemini storage is off (store: false).
import { GoogleGenAI } from "@google/genai";
import {
  geminiResponseSchema,
  parseResultSchema,
  type ParseContext,
  type ParseResult,
} from "./schema";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type ParseInput =
  | { kind: "text"; text: string }
  | { kind: "audio"; data: Buffer; mimeType: string };

/** System prompt from docs/PRODUCT.md, plus the transcript instruction. */
export function buildSystemPrompt({ today, tz }: ParseContext) {
  const weekday = WEEKDAYS[new Date(`${today}T00:00:00Z`).getUTCDay()];
  return `You are a student's assistant. Split the user's phrase into study tasks.
Today: ${today}, ${weekday}. Time zone: ${tz}.
For each task return: subject (short course name, capitalized),
title (what to hand in, 2–6 words), kind (essay | lab | colloquium | credit |
exam | coursework | test | presentation | other), due_date (YYYY-MM-DD or null),
date_confidence (high | low).
Rules: "on Friday" = the nearest future Friday; "next week" with no day =
Monday of next week, date_confidence = low; "by the end of the month" = the last
day of the month. Understand English, Ukrainian, Russian and Lithuanian and student
slang (курсач, лаба, колок, автомат). Never invent: no date → null.
Write subject and title in English.
Also return transcript: the user's words exactly as said or typed, in the original language.
If there are no study tasks, return an empty tasks array.
For audio: if there is no clear human speech, return an empty transcript and no tasks.`;
}

export class ParseError extends Error {}

let client: GoogleGenAI | null = null;
function gemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ParseError("GEMINI_API_KEY is not set");
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export async function parsePhrase(input: ParseInput, ctx: ParseContext): Promise<ParseResult> {
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  const interaction = await gemini().interactions.create({
    model,
    store: false,
    system_instruction: buildSystemPrompt(ctx),
    input:
      input.kind === "text"
        ? input.text
        : [
            {
              type: "text",
              text:
                "Transcribe only words that are clearly spoken in this recording, then extract the tasks. " +
                "If there is no clear human speech (silence, noise, music, tones), return an empty transcript " +
                "and an empty tasks array. Never guess what might have been said.",
            },
            { type: "audio", data: input.data.toString("base64"), mime_type: input.mimeType },
          ],
    generation_config: { temperature: 0, thinking_level: "low" },
    response_format: { type: "text", mime_type: "application/json", schema: geminiResponseSchema },
  });

  const raw = interaction.output_text;
  if (!raw) throw new ParseError("Empty response from the model");

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new ParseError("The model returned invalid JSON");
  }

  const parsed = parseResultSchema.safeParse(json);
  if (!parsed.success) throw new ParseError("The model returned an unexpected shape");

  const result = parsed.data;
  if (input.kind === "text" && !result.transcript) result.transcript = input.text;
  // No voice heard → no tasks, whatever else the model says (it can hallucinate on silence).
  const speech = (json as { speech_detected?: unknown }).speech_detected;
  if (input.kind === "audio" && (speech !== true || !result.transcript)) {
    result.transcript = "";
    result.tasks = [];
  }
  // A missing date can never be "high" confidence.
  for (const task of result.tasks) if (!task.due_date) task.date_confidence = "low";
  return result;
}
