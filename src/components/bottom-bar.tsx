"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { MicIcon, SubjectsIcon, TodayIcon, WeekIcon } from "./icons";

type Tab = { href: string; label: string; Icon: ComponentType<{ size?: number }> };

const TABS: Tab[] = [
  { href: "/", label: "Today", Icon: TodayIcon },
  { href: "/week", label: "This week", Icon: WeekIcon },
  { href: "/subjects", label: "Subjects", Icon: SubjectsIcon },
];

/**
 * Fixed bottom area: the big orange mic button (center) above the three-tab navigation.
 * Recording itself is wired up in stage 4; "Or type it…" also goes next to the mic then.
 */
export function BottomBar() {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)]">
      <div className="pointer-events-none mx-auto flex max-w-md justify-center pb-3">
        <button
          type="button"
          aria-label="Record what's due"
          className="pointer-events-auto flex size-18 items-center justify-center rounded-pill bg-orange text-ink shadow-[0_6px_20px_rgba(17,17,17,0.18)] ring-4 ring-bg transition-transform active:scale-95"
        >
          <MicIcon size={32} strokeWidth={2.25} />
        </button>
      </div>

      <nav aria-label="Main" className="border-t border-border bg-bg">
        <ul className="mx-auto grid h-16 max-w-md grid-cols-3">
          {TABS.map(({ href, label, Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-full min-h-11 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                    active ? "text-ink" : "text-muted"
                  }`}
                >
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-pill ${
                      active ? "bg-yellow" : ""
                    }`}
                  >
                    <Icon size={22} />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
