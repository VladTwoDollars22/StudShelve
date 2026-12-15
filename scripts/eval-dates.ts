// Stage 3 eval: does Gemini get the dates right?
// Run: npm run eval:dates   (reads .env.local; calls Gemini 11 times)
// Fixed "today" = 2026-12-15 (Tuesday), tz Europe/Vilnius, so expectations never drift.
import { parsePhrase } from "../src/lib/parse/gemini";
import type { ParseContext } from "../src/lib/parse/schema";

const ctx: ParseContext = { today: "2026-12-15", tz: "Europe/Vilnius" };

type Case = { lang: string; text: string; expected: string | null };

const cases: Case[] = [
  { lang: "en", text: "Philosophy essay due on Friday", expected: "2026-12-18" },
  { lang: "en", text: "Math exam tomorrow", expected: "2026-12-16" },
  { lang: "en", text: "Physics lab report by the end of the month", expected: "2026-12-31" },
  { lang: "uk", text: "лаба з хімії в четвер", expected: "2026-12-17" },
  { lang: "uk", text: "курсова з економіки через два тижні", expected: "2026-12-29" },
  { lang: "ru", text: "колок по матану в понедельник", expected: "2026-12-21" },
  { lang: "ru", text: "зачёт по истории 20 декабря", expected: "2026-12-20" },
  { lang: "ru", text: "презентация по маркетингу послезавтра", expected: "2026-12-17" },
  { lang: "lt", text: "filosofijos esė iki penktadienio", expected: "2026-12-18" },
  { lang: "lt", text: "matematikos egzaminas sausio 12 d.", expected: "2027-01-12" },
];

// The 15-second scenario from docs/PRODUCT.md: 3 tasks.
const scenario = {
  text: "у п'ятницю здати есе з філософії, у вівторок колоквіум з математики, через два тижні курсова",
  expected: ["2026-12-18", "2026-12-22", "2026-12-29"],
};

async function main() {
  const started = Date.now();
  const results = await Promise.all(
    cases.map(async (c) => {
      const t0 = Date.now();
      try {
        const res = await parsePhrase({ kind: "text", text: c.text }, ctx);
        const got = res.tasks[0]?.due_date ?? null;
        return { c, got, tasks: res.tasks, ok: res.tasks.length === 1 && got === c.expected, ms: Date.now() - t0 };
      } catch (err) {
        return { c, got: `ERROR ${(err as Error).message}`, tasks: [], ok: false, ms: Date.now() - t0 };
      }
    }),
  );

  for (const r of results) {
    const t = r.tasks[0];
    const detail = t ? `${t.subject} / ${t.title} / ${t.kind} / ${t.date_confidence}` : "";
    console.log(
      `${r.ok ? "OK  " : "MISS"} [${r.c.lang}] ${r.c.text}\n      expected ${r.c.expected}, got ${r.got}` +
        (r.tasks.length > 1 ? ` (${r.tasks.length} tasks)` : "") +
        `  ${detail}  ${r.ms} ms`,
    );
  }

  const correct = results.filter((r) => r.ok).length;
  console.log(`\n${correct} of ${cases.length} dates correct`);

  const t0 = Date.now();
  const sc = await parsePhrase({ kind: "text", text: scenario.text }, ctx);
  const dates = sc.tasks.map((t) => t.due_date).sort();
  const scenarioOk =
    sc.tasks.length === 3 && JSON.stringify(dates) === JSON.stringify([...scenario.expected].sort());
  console.log(`\nScenario (PRODUCT.md): ${scenarioOk ? "OK" : "MISS"} — ${sc.tasks.length} tasks, ${Date.now() - t0} ms`);
  for (const t of sc.tasks) console.log(`  ${t.due_date}  ${t.subject} / ${t.title} / ${t.kind} / ${t.date_confidence}`);
  console.log(`\nTotal ${Date.now() - started} ms`);

  if (correct < cases.length || !scenarioOk) process.exitCode = 1;
}

main();
