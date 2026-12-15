import Image from "next/image";
import Link from "next/link";
import { SettingsIcon } from "./icons";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between px-4">
        <Link href="/" aria-label="StudShelve — Today" className="flex h-11 items-center">
          <Image
            src="/brand/studshelve-lockup.svg"
            alt="StudShelve"
            width={196}
            height={28}
            priority
          />
        </Link>
        <Link
          href="/settings"
          aria-label="Settings"
          className="-mr-2 flex size-11 items-center justify-center rounded-pill text-ink hover:bg-surface"
        >
          <SettingsIcon />
        </Link>
      </div>
    </header>
  );
}
