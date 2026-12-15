"use client";

import { useMemo } from "react";
import { EmptyState, PageTitle } from "@/components/page-title";
import { TasksError, TasksSkeleton } from "@/components/tasks/task-section";
import { useTasks } from "@/components/tasks/tasks-provider";
import { formatDay } from "@/lib/dates";
import { daysLeftLabel, groupSubjects } from "@/lib/tasks/grouping";

export function SubjectsScreen() {
  const { tasks, status, today, reload } = useTasks();
  const subjects = useMemo(() => (today ? groupSubjects(tasks, today) : null), [tasks, today]);

  if (status === "loading" || !subjects) {
    return (
      <>
        <PageTitle title="Subjects" />
        <TasksSkeleton />
      </>
    );
  }
  if (status === "error") {
    return (
      <>
        <PageTitle title="Subjects" />
        <TasksError onRetry={reload} />
      </>
    );
  }

  return (
    <>
      <PageTitle title="Subjects" />
      {!subjects.length && (
        <EmptyState title="No subjects yet." hint="Subjects appear on their own from what you say." />
      )}
      <ul className="space-y-3">
        {subjects.map((s) => {
          const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
          return (
            <li key={s.name} className="rounded-card border border-border bg-surface p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="truncate text-lg font-bold">{s.name}</h2>
                <span className="shrink-0 text-sm font-medium">
                  {s.done} of {s.total} done
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${s.name} progress`}
                aria-valuemin={0}
                aria-valuemax={s.total}
                aria-valuenow={s.done}
                className="mt-3 h-2 overflow-hidden rounded-pill bg-border"
              >
                <div className="h-full rounded-pill bg-yellow" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-3 text-sm text-muted">
                {s.next ? (
                  <>
                    Next: <span className="font-semibold text-ink">{s.next.title}</span> ·{" "}
                    {formatDay(s.next.due_date)} ({daysLeftLabel(s.next.due_date!, today)})
                  </>
                ) : s.done === s.total ? (
                  "All done."
                ) : (
                  "No upcoming deadlines."
                )}
              </p>
              {s.overdue > 0 && (
                <span className="mt-2 inline-block rounded-pill bg-orange px-2 py-0.5 text-xs font-semibold text-ink">
                  {s.overdue} overdue
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
