"use client";

import { useEffect, useState } from "react";
import { promptInstall, useInstallState } from "@/lib/pwa/install";
import { CloseIcon } from "../icons";

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="inline align-[-3px]">
      <path d="M12 3v12" />
      <path d="m7 8 5-5 5 5" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

/** "Add to Home Screen" steps for iPhone/iPad, where browsers have no install prompt. */
function IosHint({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ios-install-title"
        className="relative w-full max-w-md rounded-t-[24px] bg-bg px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between">
          <h2 id="ios-install-title" className="text-xl font-bold">
            Install StudShelve
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex size-11 items-center justify-center rounded-pill hover:bg-surface">
            <CloseIcon />
          </button>
        </div>
        <ol className="mt-3 space-y-3 text-base">
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-yellow text-sm font-bold">1</span>
            <span>
              Tap <strong>Share</strong> <ShareIcon /> in Safari&apos;s toolbar.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-yellow text-sm font-bold">2</span>
            <span>
              Choose <strong>Add to Home Screen</strong>.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-yellow text-sm font-bold">3</span>
            <span>
              Tap <strong>Add</strong>. StudShelve opens from your Home Screen like an app.
            </span>
          </li>
        </ol>
      </div>
    </div>
  );
}

type Props = { variant: "header" | "row" };

/**
 * Install button. Hidden when installed or when the browser can't install.
 * header: small black pill; row: full-width Settings row.
 */
export function InstallButton({ variant }: Props) {
  const { installed, canPrompt, iosManual } = useInstallState();
  const [showIos, setShowIos] = useState(false);

  if (variant === "row" && installed) {
    return (
      <div className="flex min-h-14 w-full items-center justify-between px-4 font-medium">
        Install app
        <span className="text-sm text-muted">Installed</span>
      </div>
    );
  }
  if (!canPrompt && !iosManual) {
    if (variant === "header") return null;
    return (
      <div className="flex min-h-14 w-full items-center justify-between gap-3 px-4 font-medium">
        <span className="shrink-0">Install app</span>
        <span className="text-right text-xs text-muted">Open in Chrome, Edge or Safari to install</span>
      </div>
    );
  }

  const onClick = () => (canPrompt ? void promptInstall() : setShowIos(true));

  return (
    <>
      {variant === "header" ? (
        <button
          type="button"
          onClick={onClick}
          className="flex min-h-11 items-center rounded-pill px-1"
          aria-label="Install StudShelve"
        >
          <span className="rounded-pill bg-ink px-3.5 py-1.5 text-sm font-semibold text-bg">Install</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="flex min-h-14 w-full items-center justify-between px-4 text-left font-medium hover:bg-surface"
        >
          Install app
          <span className="rounded-pill bg-ink px-3 py-1 text-xs font-semibold text-bg">Install</span>
        </button>
      )}
      {showIos && <IosHint onClose={() => setShowIos(false)} />}
    </>
  );
}
