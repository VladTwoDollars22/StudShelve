import { EmptyState, PageTitle } from "@/components/page-title";

// Today screen. Real task lists (Overdue / Today / Tomorrow) come in stage 5.
export default function TodayPage() {
  return (
    <>
      <PageTitle title="Today" />
      <EmptyState
        title="All clear for today. Tell me what's due."
        hint={"Try: “Essay in philosophy on Friday, math colloquium on Tuesday.”"}
      />
    </>
  );
}
