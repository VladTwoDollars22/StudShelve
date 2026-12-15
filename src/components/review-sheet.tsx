"use client";

import { useEffect, useRef, useState } from "react";
import { TASK_KINDS, type TaskKind } from "@/lib/db/types";
import { formatDay } from "@/lib/dates";
import type { ParsedTask } from "@/lib/parse/schema";
import { CloseIcon, SpinnerIcon, TrashIcon } from "./icons";

export type ReviewedTask = ParsedTask & { key: string; originalDate: string | null };

const KIND_LABEL: Record<TaskKind, string> = {
  essay: "Essay",
  lab: "Lab",
  colloquium: "Colloquium",
  credit: "Credit",
  exam: "Exam",
  coursework: "Coursework",
  test: "Test",
  presentation: "Presentation",
  other: "Other",
};

type Props = {
  initial: ParsedTask[];
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (tasks: ReviewedTask[]) => void;
};

/** Bottom sheet with the recognized tasks. Every field is editable in place. */
export function ReviewSheet({ initial, saving, error, onCancel, onSave }: Props) {
  const [tasks, setTasks] = useState<ReviewedTask[]>(() =>
    initial.map((t, i) => ({ ...t, key: `${i}-${t.title}`, originalDate: t.due_date })),
  );
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onCancel, saving]);

  const update = (key: string, patch: Partial<ReviewedTask>) =>
    setTasks((list) => list.map((t) => (t.key === key ? { ...t, ...patch } : t)));
  const remove = (key: string) => setTasks((list) => list.filter((t) => t.key !== key));

  const valid = tasks.length > 0 && tasks.every((t) => t.subject.trim() && t.title.trim());
  const heading =
    tasks.length === 1 ? "Got it — 1 task found." : `Got it — ${tasks.length} tasks found.`;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-ink/40"
        onClick={() => !saving && onCancel()}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        tabIndex={-1}
        className="relative flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-[24px] bg-bg pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_32px_rgba(17,17,17,0.16)] outline-none"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-pill bg-border" aria-hidden="true" />
        <div className="flex items-center justify-between px-4 pt-2 pb-3">
          <h2 id="review-title" className="text-xl font-bold">
            {tasks.length ? heading : "No tasks left."}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Cancel"
            className="-mr-2 flex size-11 items-center justify-center rounded-pill hover:bg-surface"
          >
            <CloseIcon />
          </button>
        </div>

        <ul className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
          {tasks.map((t) => {
            const low = t.date_confidence === "low" && t.due_date === t.originalDate;
            return (
              <li key={t.key} className="rounded-card border border-border bg-surface p-3">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <label className="sr-only" htmlFor={`subject-${t.key}`}>Subject</label>
                    <input
                      id={`subject-${t.key}`}
                      value={t.subject}
                      onChange={(e) => update(t.key, { subject: e.target.value })}
                      maxLength={80}
                      className="-mb-2 min-h-11 w-full rounded-lg bg-transparent px-1 text-xs font-semibold tracking-wide text-muted uppercase focus:bg-bg"
                    />
                    <label className="sr-only" htmlFor={`title-${t.key}`}>Title</label>
                    <input
                      id={`title-${t.key}`}
                      value={t.title}
                      onChange={(e) => update(t.key, { title: e.target.value })}
                      maxLength={120}
                      className="min-h-11 w-full rounded-lg bg-transparent px-1 text-base font-semibold focus:bg-bg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(t.key)}
                    aria-label={`Remove ${t.title}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-pill text-muted hover:bg-bg hover:text-ink"
                  >
                    <TrashIcon size={20} />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor={`kind-${t.key}`}>Kind</label>
                  <select
                    id={`kind-${t.key}`}
                    value={t.kind}
                    onChange={(e) => update(t.key, { kind: e.target.value as TaskKind })}
                    className="min-h-11 rounded-pill border border-border bg-bg px-3 text-sm font-medium"
                  >
                    {TASK_KINDS.map((k) => (
                      <option key={k} value={k}>
                        {KIND_LABEL[k]}
                      </option>
                    ))}
                  </select>

                  <label
                    className={`relative flex min-h-11 flex-1 items-center rounded-pill border px-4 whitespace-nowrap ${
                      low ? "border-yellow bg-yellow" : "border-border bg-bg"
                    }`}
                  >
                    <span className="font-display text-lg font-bold">{formatDay(t.due_date)}</span>
                    <input
                      type="date"
                      aria-label={`Due date, ${formatDay(t.due_date)}`}
                      value={t.due_date ?? ""}
                      onChange={(e) => update(t.key, { due_date: e.target.value || null })}
                      onClick={(e) => {
                        try {
                          e.currentTarget.showPicker();
                        } catch {
                          // Older browsers open the picker on their own.
                        }
                      }}
                      className="absolute -inset-px cursor-pointer opacity-0"
                    />
                  </label>
                </div>
                {low && (
                  <p className="mt-2 px-1 text-xs font-semibold">
                    Check the date — tap it to change.
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {error && (
          <p role="alert" className="px-4 pb-2 text-sm font-medium">
            {error}
          </p>
        )}

        <div className="flex gap-3 border-t border-border px-4 pt-3 pb-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="min-h-12 flex-1 rounded-pill border border-border font-semibold hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(tasks)}
            disabled={!valid || saving}
            className="flex min-h-12 flex-[2] items-center justify-center gap-2 rounded-pill bg-ink font-semibold text-bg disabled:opacity-40"
          >
            {saving && <SpinnerIcon size={18} />}
            Save all
          </button>
        </div>
      </div>
    </div>
  );
}
