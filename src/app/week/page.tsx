import type { Metadata } from "next";
import { EmptyState, PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "This week" };

// This week screen. Tasks grouped by day, then Later — stage 5.
export default function WeekPage() {
  return (
    <>
      <PageTitle title="This week" />
      <EmptyState title="Nothing due this week." hint="Tap the mic and say what's coming up." />
    </>
  );
}
