"use client";

import { useEffect, useState } from "react";
import { TASKS_CHANGED_EVENT } from "@/components/composer/composer";
import { TrashIcon } from "@/components/icons";
import { OPEN_DAY_KEY } from "@/components/session-bootstrap";
import { INSTALL_LOGGED_KEY } from "@/components/pwa/pwa-setup";
import { deleteAllMyData } from "@/lib/db/tasks";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";

type State = "idle" | "confirm" | "deleting" | "deleted" | "error";

/** Settings row: deletes every task and event of this student after a confirmation sheet. */
export function DeleteData() {
  const [state, setState] = useState<State>("idle");

  useEffect(() => {
    if (state !== "confirm") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setState("idle");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state]);

  const onDelete = async () => {
    setState("deleting");
    const db = createClient();
    try {
      await ensureSession(db);
      await deleteAllMyData(db);
      try {
        localStorage.removeItem(OPEN_DAY_KEY);
        localStorage.removeItem(INSTALL_LOGGED_KEY);
      } catch {
        // No storage: nothing to clear.
      }
      window.dispatchEvent(new CustomEvent(TASKS_CHANGED_EVENT));
      setState("deleted");
    } catch {
      setState("error");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setState("confirm")}
        className="flex min-h-14 w-full items-center justify-between px-4 text-left font-medium hover:bg-surface"
      >
        Delete all my data
        <TrashIcon />
      </button>
      {(state === "deleted" || state === "error") && (
        <p role="status" className="px-4 pb-3 text-sm text-muted">
          {state === "deleted"
            ? "Done — all your tasks and history are deleted."
            : "Couldn't delete — check your connection and try again."}
        </p>
      )}

      {(state === "confirm" || state === "deleting") && (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 bg-ink/40"
            onClick={() => state === "confirm" && setState("idle")}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            className="relative w-full max-w-md rounded-t-[24px] bg-bg px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
          >
            <h2 id="delete-title" className="text-xl font-bold">
              Delete all your data?
            </h2>
            <p id="delete-desc" className="mt-2 text-sm text-muted">
              All your tasks and history will be deleted from StudShelve. This can&apos;t be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setState("idle")}
                disabled={state === "deleting"}
                className="min-h-12 flex-1 rounded-pill border border-border font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onDelete}
                disabled={state === "deleting"}
                autoFocus
                className="min-h-12 flex-1 rounded-pill bg-ink font-semibold text-bg disabled:opacity-60"
              >
                {state === "deleting" ? "Deleting…" : "Delete everything"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
