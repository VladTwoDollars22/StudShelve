"use client";

import { useMemo } from "react";
import { EmptyState, PageTitle } from "@/components/page-title";
import { TaskSection, TasksError, TasksSkeleton } from "@/components/tasks/task-section";
import { useTasks } from "@/components/tasks/tasks-provider";
import { formatDay, relativeDay } from "@/lib/dates";
import { groupWeek } from "@/lib/tasks/grouping";

export function WeekScreen() {
  const { tasks, status, today, reload } = useTasks();
  const groups = useMemo(() => (today ? groupWeek(tasks, today) : null), [tasks, today]);

  if (status === "loading" || !groups) {
    return (
      <>
        <PageTitle title="This week" />
        <TasksSkeleton />
      </>
    );
  }
  if (status === "error") {
    return (
      <>
        <PageTitle title="This week" />
        <TasksError onRetry={reload} />
      </>
    );
  }

  const n = groups.openThisWeek;
  const subtitle = n === 0 ? "Nothing due this week." : n === 1 ? "1 thing due this week." : `${n} things due this week.`;
  const empty = !groups.days.length && !groups.later.length && !groups.noDate.length;

  return (
    <>
      <PageTitle title="This week" subtitle={subtitle} />
      {empty && <EmptyState title="Nothing due this week." hint="Tap the mic or type what's coming up." />}

      {groups.days.map((d) => {
        const rel = relativeDay(d.date, today);
        return (
          <TaskSection
            key={d.date}
            title={formatDay(d.date)}
            hint={rel === "Today" || rel === "Tomorrow" ? rel : undefined}
            tasks={d.tasks}
            showDate={false}
          />
        );
      })}
      <TaskSection title="Later" tasks={groups.later} />
      <TaskSection title="No date" tasks={groups.noDate} showDate={false} />
    </>
  );
}
