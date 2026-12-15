"use client";

import { useEffect } from "react";
import { todayIso } from "@/lib/dates";
import * as db from "@/lib/db/tasks";
import { runningStandalone } from "@/lib/pwa/install";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";

declare global {
  interface Window {
    /** Dev-only console helpers, e.g. `await studshelve.createTasks([{ subject: "Math", title: "Lab 3" }])`. */
    studshelve?: Record<string, unknown>;
  }
}

export const OPEN_DAY_KEY = "studshelve:open-day";

/** `open` event: first open per device per (local) day — for the "came back next day" metric. */
async function logOpenOncePerDay(supabase: ReturnType<typeof createClient>) {
  const today = todayIso();
  try {
    if (localStorage.getItem(OPEN_DAY_KEY) === today) return;
    localStorage.setItem(OPEN_DAY_KEY, today);
  } catch {
    // No storage (private mode): log anyway.
  }
  await db.logEvent(supabase, "open", { standalone: runningStandalone() });
}

/** Signs the student in anonymously on first open (no UI). Mounted once in the root layout. */
export function SessionBootstrap() {
  useEffect(() => {
    const supabase = createClient();
    ensureSession(supabase)
      .then(() => logOpenOncePerDay(supabase))
      .catch((err) => console.error("Anonymous sign-in failed:", err.message));

    if (process.env.NODE_ENV === "development") {
      window.studshelve = {
        userId: () => ensureSession(supabase),
        listTasks: () => db.listTasks(supabase),
        createTasks: (tasks: Parameters<typeof db.createTasks>[1]) => db.createTasks(supabase, tasks),
        updateTask: (id: string, patch: Parameters<typeof db.updateTask>[2]) =>
          db.updateTask(supabase, id, patch),
        toggleDone: (id: string, done: boolean) => db.toggleDone(supabase, id, done),
        deleteAllMyData: () => db.deleteAllMyData(supabase),
        logEvent: (type: Parameters<typeof db.logEvent>[1], meta?: Parameters<typeof db.logEvent>[2]) =>
          db.logEvent(supabase, type, meta),
      };
    }
  }, []);

  return null;
}
