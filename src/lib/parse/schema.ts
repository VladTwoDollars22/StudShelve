import { z } from "zod";
import { TASK_KINDS } from "@/lib/db/types";

export const MAX_TEXT_CHARS = 1000;
export const MAX_AUDIO_BYTES = 2 * 1024 * 1024;
export const MAX_AUDIO_SECONDS = 30;
export const AUDIO_TYPES = ["audio/webm", "audio/mp4"] as const;

export const ERROR_COULDNT_HEAR = "Couldn't hear that — try again or type it";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** today + tz that every request carries (from the student's device). */
export const parseContextSchema = z.object({
  today: isoDate.refine(isRealDate, "Invalid date"),
  tz: z.string().min(1).max(64).refine(isValidTimeZone, "Unknown time zone"),
});

export const parseTextRequestSchema = parseContextSchema.extend({
  text: z.string().trim().min(1, "Say or type at least a few words").max(MAX_TEXT_CHARS, "That's too long — keep it under 1000 characters"),
});

export type ParseContext = z.infer<typeof parseContextSchema>;

/** One task as returned to the client (Review sheet). */
export const parsedTaskSchema = z.object({
  subject: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  kind: z.enum(TASK_KINDS).catch("other"),
  due_date: isoDate.refine(isRealDate).nullable().catch(null),
  date_confidence: z.enum(["high", "low"]).catch("low"),
});

export const parseResultSchema = z.object({
  transcript: z.string().trim().max(4000).catch(""),
  tasks: z.array(parsedTaskSchema).max(20),
});

export type ParsedTask = z.infer<typeof parsedTaskSchema>;
export type ParseResult = z.infer<typeof parseResultSchema>;

/** JSON schema sent to Gemini as response_format (structured output). */
export const geminiResponseSchema = {
  type: "object",
  properties: {
    speech_detected: {
      type: "boolean",
      description:
        "For audio: true only if a human voice saying words is clearly audible. False for silence, noise, music or tones. Always true for typed text.",
    },
    transcript: {
      type: "string",
      description: "The user's words exactly as said or typed, in the original language.",
    },
    tasks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          subject: { type: "string" },
          title: { type: "string" },
          kind: { type: "string", enum: [...TASK_KINDS] },
          due_date: { type: ["string", "null"], description: "YYYY-MM-DD or null" },
          date_confidence: { type: "string", enum: ["high", "low"] },
        },
        required: ["subject", "title", "kind", "due_date", "date_confidence"],
      },
    },
  },
  required: ["speech_detected", "transcript", "tasks"],
} as const;

export function isRealDate(value: string) {
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
