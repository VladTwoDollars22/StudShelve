// Stage 5 check: grouping logic for Today / This week / Subjects.
// Run: npm run check:grouping   (no network, no keys)
import type { Task } from "../src/lib/db/types";
import { formatDay } from "../src/lib/dates";
import { addDays, groupSubjects, groupToday, groupWeek } from "../src/lib/tasks/grouping";

const today = "2026-12-15"; // Tuesday
let n = 0;
const task = (p: Partial<Task>): Task => ({
  id: String(++n),
  user_id: "u",
  subject: "Math",
  title: `Task ${n}`,
  kind: "other",
  due_date: null,
  done: false,
  done_at: null,
  source_text: null,
  created_at: `2026-12-01T00:00:0${n % 10}Z`,
  ...p,
});

const tasks: Task[] = [
  task({ title: "Old lab", subject: "Physics", due_date: "2026-12-10" }), // overdue
  task({ title: "Old done", subject: "Physics", due_date: "2026-12-11", done: true }), // overdue but done
  task({ title: "Essay", subject: "Philosophy", due_date: today }),
  task({ title: "Quiz", subject: "math", due_date: today, done: true }),
  task({ title: "Colloquium", subject: "Math", due_date: "2026-12-16" }), // tomorrow
  task({ title: "Report", subject: "Math", due_date: "2026-12-21" }), // +6 → this week
  task({ title: "Coursework", subject: "Economics", due_date: "2026-12-22" }), // +7 → later
  task({ title: "Read Kant", subject: "Philosophy", due_date: null }), // no date
];

const results: boolean[] = [];
const check = (name: string, ok: boolean, got?: unknown) => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : ` — got ${JSON.stringify(got)}`}`);
};
const titles = (list: Task[]) => list.map((t) => t.title);

const t = groupToday(tasks, today);
check("Today: overdue = open past tasks only", JSON.stringify(titles(t.overdue)) === '["Old lab"]', titles(t.overdue));
check("Today: today = open first, then done", JSON.stringify(titles(t.today)) === '["Essay","Quiz"]', titles(t.today));
check("Today: tomorrow", JSON.stringify(titles(t.tomorrow)) === '["Colloquium"]', titles(t.tomorrow));

const w = groupWeek(tasks, today);
check("Week: 3 day groups (Dec 15, 16, 21)", JSON.stringify(w.days.map((d) => d.date)) === '["2026-12-15","2026-12-16","2026-12-21"]', w.days.map((d) => d.date));
check("Week: today+7 goes to Later", JSON.stringify(titles(w.later)) === '["Coursework"]', titles(w.later));
check("Week: no date group", JSON.stringify(titles(w.noDate)) === '["Read Kant"]', titles(w.noDate));
check("Week: 3 open this week", w.openThisWeek === 3, w.openThisWeek);
check("Week: overdue not in week", !w.days.some((d) => d.tasks.some((x) => x.title === "Old lab")));

const s = groupSubjects(tasks, today);
const math = s.find((x) => x.name === "Math");
check("Subjects: 'math' and 'Math' merged", s.filter((x) => x.name.toLowerCase() === "math").length === 1);
check("Subjects: Math 1 of 3 done", math?.done === 1 && math?.total === 3, math);
check("Subjects: Math next = Colloquium", math?.next?.title === "Colloquium", math?.next?.title);
check("Subjects: Physics 1 overdue, no next", s.find((x) => x.name === "Physics")?.overdue === 1 && !s.find((x) => x.name === "Physics")?.next);
check("Subjects: sorted by nearest deadline", s[0].name === "Philosophy", s.map((x) => x.name));

check("addDays across year end", addDays("2026-12-31", 1) === "2027-01-01");
check('formatDay "Fri, Dec 18"', formatDay("2026-12-18") === "Fri, Dec 18", formatDay("2026-12-18"));

const passed = results.filter(Boolean).length;
console.log(`\n${passed} of ${results.length} checks passed`);
if (passed !== results.length) process.exitCode = 1;
