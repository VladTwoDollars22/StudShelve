import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { InstallButton } from "@/components/pwa/install-button";
import { SessionStatus } from "@/components/session-status";
import { DeleteData } from "@/components/settings/delete-data";
import { GetPlus } from "@/components/settings/get-plus";

export const metadata: Metadata = { title: "Settings" };

// Settings: Install, Delete all my data, Get Plus (willingness-to-pay check), privacy note.
export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Settings" />

      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border">
        <li>
          <InstallButton variant="row" />
        </li>
        <li>
          <DeleteData />
        </li>
      </ul>

      <GetPlus />

      <section className="mt-6">
        <h2 className="text-base font-semibold">Privacy</h2>
        <p className="mt-1 text-sm text-muted">
          Audio is never stored. Only the recognized text of your tasks is saved, plus anonymous usage events (like “task saved”) to improve the app. No name, email or account.
        </p>
      </section>

      <div className="mt-6">
        <SessionStatus />
      </div>
    </>
  );
}
