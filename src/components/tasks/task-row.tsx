"use client";

import { formatDay } from "@/lib/dates";
import type { Task } from "@/lib/db/types";
import { useTasks } from "./tasks-provider";

const KIND: Record<Task["kind"], string> = {
  essay: "Essay",
  lab: "Lab",
  colloquium: "Colloquium",
  credit: "Credit",
  exam: "Exam",
  coursework: "Coursework",
  test: "Test",
  presentation: "Presentation",
  other: "Task",
};

type Props = {
  task: Task;
  /** Show the date on the right (hidden inside day groups where it is the heading). */
  showDate?: boolean;
  overdue?: boolean;
};

/** One task: big checkbox (Done), title, subject · kind, date. */
export function TaskRow({ task, showDate = true, overdue = false }: Props) {
  const { setDone } = useTasks();
  const id = `task-${task.id}`;

  return (
    <li className="flex items-center gap-1 rounded-card border border-border bg-bg pr-3">
      <label htmlFor={id} className="flex size-12 shrink-0 cursor-pointer items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={task.done}
          onChange={(e) => setDone(task.id, e.target.checked)}
          aria-label={task.done ? `Mark “${task.title}” as not done` : `Mark “${task.title}” as done`}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex size-6 items-center justify-center rounded-md border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${
            task.done ? "border-ink bg-ink text-bg" : "border-muted"
          }`}
        >
          {task.done && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5 9-10" />
            </svg>
          )}
        </span>
      </label>

      <div className={`min-w-0 flex-1 py-2.5 ${task.done ? "text-muted" : ""}`}>
        <p className={`line-clamp-2 font-semibold break-words ${task.done ? "line-through" : ""}`}>{task.title}</p>
        <p className="truncate text-sm text-muted">
          {task.subject} · {KIND[task.kind]}
        </p>
      </div>

      {overdue && (
        <span className="shrink-0 rounded-pill bg-orange px-2 py-0.5 text-xs font-semibold text-ink">
          Overdue
        </span>
      )}
      {showDate && !overdue && (
        <span className="shrink-0 text-sm font-medium text-muted">{formatDay(task.due_date)}</span>
      )}
    </li>
  );
}
