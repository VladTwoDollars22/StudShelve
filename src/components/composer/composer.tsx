"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createTasks, logEvent } from "@/lib/db/tasks";
import { parseAudio, parseText, ParseRequestError } from "@/lib/parse/client";
import { ERROR_COULDNT_HEAR, MAX_TEXT_CHARS, type ParseResult } from "@/lib/parse/schema";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";
import { MicIcon, SendIcon, SpinnerIcon, StopIcon } from "../icons";
import { ReviewSheet, type ReviewedTask } from "../review-sheet";
import { useRecorder, type Recording, type RecorderError } from "./use-recorder";

type Mode = "voice" | "text";
type Status = { tone: "info" | "error"; text: string } | null;

const RECORDER_ERRORS: Record<RecorderError, string> = {
  insecure: "Voice needs a secure (https) page — type it instead.",
  unsupported: "This browser can't record audio — type it instead.",
  denied: "Microphone is blocked. Allow it in your browser settings, or type it instead.",
  "no-mic": "No microphone found — type it instead.",
  failed: "Couldn't start the microphone — try again or type it.",
};

/** Event other screens listen to after tasks are saved (stage 5 lists). */
export const TASKS_CHANGED_EVENT = "studshelve:tasks-changed";

function formatElapsed(sec: number) {
  const s = Math.floor(sec);
  return `0:${String(s).padStart(2, "0")}`;
}

/**
 * The input dock: chat-style text bar + orange mic button.
 * Phrase (voice or text) → /api/parse → Review sheet → Save all → Supabase.
 */
export function Composer() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [review, setReview] = useState<{ result: ParseResult; mode: Mode } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // When the student started this phrase (first keystroke or mic tap): metric "time to add".
  const inputStartRef = useRef<number | null>(null);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const db = useCallback(() => (supabaseRef.current ??= createClient()), []);

  // Auto-hide the "Saved" message.
  useEffect(() => {
    if (status?.tone !== "info") return;
    const t = window.setTimeout(() => setStatus(null), 3500);
    return () => window.clearTimeout(t);
  }, [status]);

  // Grow the textarea up to ~4 lines.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  const handleResult = useCallback(
    async (result: ParseResult, mode: Mode, startedAt: number) => {
      const supabase = db();
      void logEvent(supabase, "parse", {
        mode,
        tasks: result.tasks.length,
        ms: Math.round(performance.now() - startedAt),
      });
      if (result.tasks.length === 0) {
        setStatus({
          tone: "error",
          text:
            mode === "voice"
              ? ERROR_COULDNT_HEAR
              : "No tasks found. Try something like “Math exam on Friday”.",
        });
        return;
      }
      setSaveError(null);
      setReview({ result, mode });
    },
    [db],
  );

  const runParse = useCallback(
    async (mode: Mode, call: () => Promise<ParseResult>) => {
      setStatus(null);
      setParsing(true);
      const startedAt = performance.now();
      try {
        await ensureSession(db());
        const result = await call();
        await handleResult(result, mode, startedAt);
      } catch (err) {
        setStatus({
          tone: "error",
          text: err instanceof ParseRequestError ? err.message : ERROR_COULDNT_HEAR,
        });
      } finally {
        setParsing(false);
      }
    },
    [db, handleResult],
  );

  const onRecorded = useCallback(
    (rec: Recording) => {
      if (!rec.heardVoice || rec.blob.size === 0) {
        setStatus({ tone: "error", text: ERROR_COULDNT_HEAR });
        return;
      }
      void runParse("voice", () => parseAudio(rec.blob, rec.durationSec));
    },
    [runParse],
  );

  const recorder = useRecorder(onRecorded);

  const onMic = async () => {
    if (recorder.recording) {
      recorder.stop();
      return;
    }
    setStatus(null);
    inputStartRef.current = performance.now();
    const error = await recorder.start();
    if (error) setStatus({ tone: "error", text: RECORDER_ERRORS[error] });
  };

  const sendText = () => {
    const value = text.trim();
    if (!value || parsing) return;
    void runParse("text", () => parseText(value));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendText();
    }
  };

  const onSave = async (tasks: ReviewedTask[]) => {
    if (!review) return;
    setSaving(true);
    setSaveError(null);
    const supabase = db();
    try {
      await ensureSession(supabase);
      const saved = await createTasks(
        supabase,
        tasks.map((t) => ({
          subject: t.subject.trim(),
          title: t.title.trim(),
          kind: t.kind,
          due_date: t.due_date,
          source_text: review.result.transcript || null,
        })),
      );
      const edited = tasks.filter((t) => t.due_date !== t.originalDate);
      await Promise.all([
        logEvent(supabase, "save", {
          mode: review.mode,
          count: saved.length,
          found: review.result.tasks.length,
          edited_dates: edited.length,
          input_ms: inputStartRef.current === null ? null : Math.round(performance.now() - inputStartRef.current),
        }),
        ...edited.map((t) =>
          logEvent(supabase, "edit_date", {
            from: t.originalDate,
            to: t.due_date,
            confidence: t.date_confidence,
          }),
        ),
      ]);
      if (review.mode === "text") setText("");
      inputStartRef.current = null;
      setReview(null);
      setStatus({
        tone: "info",
        text: saved.length === 1 ? "Saved — 1 task added." : `Saved — ${saved.length} tasks added.`,
      });
      window.dispatchEvent(new CustomEvent(TASKS_CHANGED_EVENT));
      router.refresh();
    } catch {
      setSaveError("Couldn't save — check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const busy = parsing || recorder.recording;
  const canSend = text.trim().length > 0 && !busy;

  return (
    <>
      <div className="mx-auto w-full max-w-md px-3 pb-2">
        <p
          aria-live="polite"
          className={`min-h-0 px-2 text-sm ${status ? "pb-2" : ""} ${
            status?.tone === "error" ? "font-medium text-ink" : "text-muted"
          }`}
        >
          {status?.text}
        </p>

        <div className="flex items-end gap-2">
          <div className="flex min-h-14 flex-1 items-end rounded-[28px] border border-border bg-surface py-1.5 pr-1.5 pl-4 focus-within:border-ink">
            {recorder.recording ? (
              <div className="flex min-h-11 flex-1 items-center gap-3" role="status">
                <span className="text-sm font-semibold">Listening… {formatElapsed(recorder.elapsed)}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-border" aria-hidden="true">
                  <span
                    className="block h-full rounded-pill bg-orange transition-[width] duration-75"
                    style={{ width: `${Math.max(4, recorder.level * 100)}%` }}
                  />
                </span>
              </div>
            ) : parsing ? (
              <div className="flex min-h-11 flex-1 items-center gap-2 text-sm font-semibold" role="status">
                <SpinnerIcon size={18} /> Reading…
              </div>
            ) : (
              <>
                <label htmlFor="composer-text" className="sr-only">
                  Type what&apos;s due
                </label>
                <textarea
                  id="composer-text"
                  ref={textareaRef}
                  rows={1}
                  value={text}
                  maxLength={MAX_TEXT_CHARS}
                  onChange={(e) => {
                    if (!text && e.target.value) inputStartRef.current ??= performance.now();
                    setText(e.target.value);
                  }}
                  onKeyDown={onKeyDown}
                  placeholder="Type what's due…"
                  enterKeyHint="send"
                  className="max-h-30 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={sendText}
                  disabled={!canSend}
                  aria-label="Send"
                  className="ml-1 flex size-11 shrink-0 items-center justify-center rounded-pill bg-ink text-bg transition-opacity disabled:opacity-0"
                >
                  <SendIcon size={20} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onMic}
            disabled={parsing}
            aria-label={recorder.recording ? "Stop recording" : "Record what's due"}
            aria-pressed={recorder.recording}
            className="flex size-16 shrink-0 items-center justify-center rounded-pill bg-orange text-ink shadow-[0_6px_20px_rgba(17,17,17,0.18)] transition-transform active:scale-95 disabled:opacity-60"
          >
            {recorder.recording ? <StopIcon size={28} /> : <MicIcon size={30} strokeWidth={2.25} />}
          </button>
        </div>
      </div>

      {review && (
        <ReviewSheet
          initial={review.result.tasks}
          saving={saving}
          error={saveError}
          onCancel={() => setReview(null)}
          onSave={onSave}
        />
      )}
    </>
  );
}
