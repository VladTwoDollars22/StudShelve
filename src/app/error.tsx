"use client";

import { useEffect } from "react";
import { EmptyState, PageTitle } from "@/components/page-title";

// Error boundary for screens: keeps the header and input dock, offers a retry.
export default function ScreenError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageTitle title="Something went wrong" />
      <EmptyState title="This screen didn't load." hint="Your tasks are saved. Try again in a moment." />
      <button
        type="button"
        onClick={() => retry()}
        className="mt-5 min-h-12 w-full rounded-pill bg-ink px-5 font-semibold text-bg"
      >
        Try again
      </button>
    </>
  );
}
