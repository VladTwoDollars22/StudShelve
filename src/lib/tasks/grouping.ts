// Pure grouping for the three screens. All dates are YYYY-MM-DD strings, so plain
// string comparison orders them correctly. `today` always comes from the device.
import type { Task } from "@/lib/db/types";
import { daysBetween } from "@/lib/dates";

const byDueThenCreated = (a: Task, b: Task) =>
  (a.due_date ?? "9999-12-31").localeCompare(b.due_date ?? "9999-12-31") ||
  a.created_at.localeCompare(b.created_at);

/** Open tasks first, done ones at the end (still visible, struck through). */
const openFirst = (a: Task, b: Task) => Number(a.done) - Number(b.done) || byDueThenCreated(a, b);

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type TodayGroups = { overdue: Task[]; today: Task[]; tomorrow: Task[] };

/** Today screen: overdue (open only), due today (open + done), due tomorrow (open + done). */
export function groupToday(tasks: Task[], today: string): TodayGroups {
  const tomorrow = addDays(today, 1);
  return {
    overdue: tasks.filter((t) => !t.done && t.due_date !== null && t.due_date < today).sort(byDueThenCreated),
    today: tasks.filter((t) => t.due_date === today).sort(openFirst),
    tomorrow: tasks.filter((t) => t.due_date === tomorrow).sort(openFirst),
  };
}

export type DayGroup = { date: string; tasks: Task[] };
export type WeekGroups = { days: DayGroup[]; later: Task[]; noDate: Task[]; openThisWeek: number };

/** This week screen: the next 7 days (today … today+6) by day, then Later, then No date. */
export function groupWeek(tasks: Task[], today: string): WeekGroups {
  const lastDay = addDays(today, 6);
  const days: DayGroup[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(today, i);
    const dayTasks = tasks.filter((t) => t.due_date === date).sort(openFirst);
    if (dayTasks.length) days.push({ date, tasks: dayTasks });
  }
  return {
    days,
    later: tasks.filter((t) => t.due_date !== null && t.due_date > lastDay).sort(openFirst),
    noDate: tasks.filter((t) => t.due_date === null).sort(openFirst),
    openThisWeek: days.reduce((n, d) => n + d.tasks.filter((t) => !t.done).length, 0),
  };
}

export type SubjectSummary = {
  name: string;
  total: number;
  done: number;
  /** Nearest open task due today or later (null if none). */
  next: Task | null;
  overdue: number;
};

/** Subjects screen: one card per subject (case-insensitive), nearest deadline first. */
export function groupSubjects(tasks: Task[], today: string): SubjectSummary[] {
  const map = new Map<string, Task[]>();
  for (const t of tasks) {
    const key = t.subject.trim().toLowerCase();
    map.set(key, [...(map.get(key) ?? []), t]);
  }
  const list = [...map.values()].map((group): SubjectSummary => {
    const open = group.filter((t) => !t.done);
    const upcoming = open.filter((t) => t.due_date !== null && t.due_date >= today).sort(byDueThenCreated);
    // Most frequent spelling wins as the display name.
    const counts = new Map<string, number>();
    for (const t of group) counts.set(t.subject.trim(), (counts.get(t.subject.trim()) ?? 0) + 1);
    const name = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    return {
      name,
      total: group.length,
      done: group.length - open.length,
      next: upcoming[0] ?? null,
      overdue: open.filter((t) => t.due_date !== null && t.due_date < today).length,
    };
  });
  return list.sort(
    (a, b) =>
      (a.next?.due_date ?? "9999-12-31").localeCompare(b.next?.due_date ?? "9999-12-31") ||
      a.name.localeCompare(b.name),
  );
}

/** "Due in 3 days" style hint used under subject cards. */
export function daysLeftLabel(iso: string, today: string): string {
  const d = daysBetween(today, iso);
  if (d === 0) return "due today";
  if (d === 1) return "due tomorrow";
  return `in ${d} days`;
}
