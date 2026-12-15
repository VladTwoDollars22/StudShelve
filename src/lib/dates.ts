// Date helpers. Task dates are plain calendar days (YYYY-MM-DD), never timestamps,
// so formatting always uses UTC to avoid shifting the day.

/** The device's IANA time zone, e.g. "Europe/Vilnius". */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/** Today's date as YYYY-MM-DD in the given time zone. */
export function todayIso(tz: string = deviceTimeZone(), now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(now);
}

const shortFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

/** "Fri, Dec 18". Returns "No date" for null. */
export function formatDay(iso: string | null): string {
  if (!iso) return "No date";
  return shortFmt.format(new Date(`${iso}T00:00:00Z`));
}

/** Whole days from `from` to `to` (both YYYY-MM-DD). */
export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000,
  );
}

/** "Today", "Tomorrow", "In 3 days", "2 days ago" relative to `today`. */
export function relativeDay(iso: string | null, today: string): string | null {
  if (!iso) return null;
  const d = daysBetween(today, iso);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  return d > 0 ? `In ${d} days` : `${-d} days ago`;
}
