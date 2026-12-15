"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { Composer } from "./composer/composer";
import { SubjectsIcon, TodayIcon, WeekIcon } from "./icons";

type Tab = { href: string; label: string; Icon: ComponentType<{ size?: number }> };

const TABS: Tab[] = [
  { href: "/", label: "Today", Icon: TodayIcon },
  { href: "/week", label: "This week", Icon: WeekIcon },
  { href: "/subjects", label: "Subjects", Icon: SubjectsIcon },
];

/**
 * Fixed bottom area: the input dock (chat-style text bar + orange mic) above the tabs.
 */
export function BottomBar() {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)]">
      <div className="bg-linear-to-t from-bg from-80% to-bg/0 pt-4">
        <Composer />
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
