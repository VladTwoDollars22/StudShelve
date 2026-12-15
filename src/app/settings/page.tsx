import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { SessionStatus } from "@/components/session-status";

export const metadata: Metadata = { title: "Settings" };

// Settings. Install (stage 6), Get Plus and Delete all my data (stage 7) are placeholders.
export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Settings" />

      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
        <li>
          <button
            type="button"
            disabled
            className="flex min-h-14 w-full items-center justify-between px-4 text-left font-medium disabled:text-muted"
          >
            Install app
            <span className="text-xs">Soon</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            disabled
            className="flex min-h-14 w-full items-center justify-between px-4 text-left font-medium disabled:text-muted"
          >
            Delete all my data
            <span className="text-xs">Soon</span>
          </button>
        </li>
      </ul>

      <section className="mt-6">
        <h2 className="text-base font-semibold">Privacy</h2>
        <p className="mt-1 text-sm text-muted">
          Audio is never stored. Only the recognized text of your tasks is saved.
        </p>
      </section>

      <div className="mt-6">
        <SessionStatus />
      </div>
    </>
  );
}
