import Image from "next/image";
import Link from "next/link";
import { SettingsIcon } from "./icons";
import { InstallButton } from "./pwa/install-button";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between gap-2 px-4">
        <Link href="/" aria-label="StudShelve — Today" className="flex h-11 min-w-0 items-center">
          <Image
            src="/brand/studshelve-lockup.svg"
            alt="StudShelve"
            width={175}
            height={25}
            priority
          />
        </Link>
        <div className="flex items-center gap-1">
          <InstallButton variant="header" />
          <Link
            href="/settings"
            aria-label="Settings"
            className="-mr-2 flex size-11 items-center justify-center rounded-pill text-ink hover:bg-surface"
          >
            <SettingsIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}
