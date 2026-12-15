"use client";

import { useMemo } from "react";
import { EmptyState, PageTitle } from "@/components/page-title";
import { TaskSection, TasksError, TasksSkeleton } from "@/components/tasks/task-section";
import { useTasks } from "@/components/tasks/tasks-provider";
import { formatDay } from "@/lib/dates";
import { addDays, groupToday } from "@/lib/tasks/grouping";

export function TodayScreen() {
  const { tasks, status, today, reload } = useTasks();
  const groups = useMemo(() => (today ? groupToday(tasks, today) : null), [tasks, today]);

  const subtitle = today ? formatDay(today) : undefined;
  if (status === "loading" || !groups) {
    return (
      <>
        <PageTitle title="Today" subtitle={subtitle} />
        <TasksSkeleton />
      </>
    );
  }
  if (status === "error") {
    return (
      <>
        <PageTitle title="Today" subtitle={subtitle} />
        <TasksError onRetry={reload} />
      </>
    );
  }

  const openToday = groups.today.filter((t) => !t.done).length;
  const nothingNow = !groups.overdue.length && !openToday;

  return (
    <>
      <PageTitle title="Today" subtitle={subtitle} />

      {nothingNow && (
        <div className="mb-5">
          <EmptyState
            title="All clear for today. Tell me what's due."
            hint={"Try: “Essay in philosophy on Friday, math colloquium on Tuesday.”"}
          />
        </div>
      )}

      <TaskSection title="Overdue" tasks={groups.overdue} overdue />
      <TaskSection
        title="Today"
        tasks={groups.today}
        showDate={false}
        hint={openToday ? (openToday === 1 ? "1 to do" : `${openToday} to do`) : "Done"}
      />
      <TaskSection
        title="Tomorrow"
        tasks={groups.tomorrow}
        showDate={false}
        hint={formatDay(addDays(today, 1))}
      />
    </>
  );
}
