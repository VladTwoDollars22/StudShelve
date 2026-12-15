import Image from "next/image";
import { SessionStatus } from "./session-status";

// Stage 0 placeholder. The real app shell (header, tabs, mic button) comes in stage 1.
export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Image
        src="/brand/studshelve-lockup.svg"
        alt="StudShelve"
        width={280}
        height={40}
        priority
      />
      <h1 className="text-2xl font-semibold">Say what&apos;s due. See what&apos;s today.</h1>
      <SessionStatus />
    </main>
  );
}
