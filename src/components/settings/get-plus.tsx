"use client";

import { useState } from "react";
import { logEvent } from "@/lib/db/tasks";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";

/** Willingness-to-pay check: no payment, only a `plus_click` event and a "coming soon" note. */
export function GetPlus() {
  const [clicked, setClicked] = useState(false);

  const onClick = async () => {
    setClicked(true);
    const db = createClient();
    try {
      await ensureSession(db);
      await logEvent(db, "plus_click");
    } catch {
      // A lost metric must not show an error to the student.
    }
  };

  return (
    <section className="mt-6 rounded-card border border-border bg-surface p-4">
      <h2 className="text-lg font-bold">StudShelve Plus</h2>
      <p className="mt-1 text-sm text-muted">Support the app and get new features first.</p>
      <button
        type="button"
        onClick={onClick}
        className="mt-4 min-h-12 w-full rounded-pill bg-yellow px-5 font-semibold text-ink"
      >
        Get Plus — €9 / semester
      </button>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-center text-sm font-medium">
        {clicked ? "Coming soon — we'll let you know." : ""}
      </p>
    </section>
  );
}
