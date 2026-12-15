import type { Metadata } from "next";
import { EmptyState, PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Subjects" };

// Subjects screen. One card per subject with progress — stage 5.
export default function SubjectsPage() {
  return (
    <>
      <PageTitle title="Subjects" />
      <EmptyState
        title="No subjects yet."
        hint="Subjects appear on their own from what you say."
      />
    </>
  );
}
