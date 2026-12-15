import Link from "next/link";
import { EmptyState, PageTitle } from "@/components/page-title";

export default function NotFound() {
  return (
    <>
      <PageTitle title="Page not found" />
      <EmptyState title="This page doesn't exist." hint="Your tasks are safe — go back to Today." />
      <Link
        href="/"
        className="mt-5 flex min-h-12 items-center justify-center rounded-pill bg-ink px-5 font-semibold text-bg"
      >
        Go to Today
      </Link>
    </>
  );
}
