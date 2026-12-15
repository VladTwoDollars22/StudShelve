"use client";

import type { ReactNode } from "react";
import type { Task } from "@/lib/db/types";
import { TaskRow } from "./task-row";

type Props = {
  title: ReactNode;
  tasks: Task[];
  showDate?: boolean;
  overdue?: boolean;
  hint?: string;
};

export function TaskSection({ title, tasks, showDate, overdue, hint }: Props) {
  if (!tasks.length) return null;
  return (
    <section className="mt-5 first:mt-0">
      <h2 className="mb-2 flex items-baseline justify-between text-base font-semibold">
        <span>{title}</span>
        {hint && <span className="font-sans text-sm font-normal text-muted">{hint}</span>}
      </h2>
      <ul className="space-y-2">
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} showDate={showDate} overdue={overdue} />
        ))}
      </ul>
    </section>
  );
}

/** Placeholder rows while tasks load. */
export function TasksSkeleton() {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Loading tasks">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-card bg-surface" />
      ))}
    </div>
  );
}

export function TasksError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-card border border-border bg-surface p-4">
      <p className="text-sm">Couldn&apos;t load your tasks. Check your connection.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 min-h-11 rounded-pill bg-ink px-5 text-sm font-semibold text-bg"
      >
        Try again
      </button>
    </div>
  );
}
