"use client";

// Install state shared by the header button and Settings.
// `beforeinstallprompt` can fire before React mounts, so it is captured at module load
// (this module is imported by PwaSetup in the root layout).
import { useSyncExternalStore } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallState = {
  /** Already running as an installed app. */
  installed: boolean;
  /** Chrome/Edge/Android: native prompt available. */
  canPrompt: boolean;
  /** iPhone/iPad Safari: no prompt API, show "Share → Add to Home Screen". */
  iosManual: boolean;
};

let deferred: BeforeInstallPromptEvent | null = null;
let justInstalled = false;
const listeners = new Set<() => void>();
const emit = () => {
  snapshot = compute();
  listeners.forEach((l) => l());
};

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  const ua = navigator.userAgent;
  // iPadOS 13+ reports as Mac; touch points give it away.
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

function compute(): InstallState {
  const installed = justInstalled || isStandalone();
  return {
    installed,
    canPrompt: !installed && deferred !== null,
    iosManual: !installed && deferred === null && isIos(),
  };
}

const SERVER: InstallState = { installed: false, canPrompt: false, iosManual: false };
let snapshot: InstallState = SERVER;

if (typeof window !== "undefined") {
  snapshot = compute();
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own Install button
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    justInstalled = true;
    emit();
    window.dispatchEvent(new CustomEvent("studshelve:installed", { detail: { via: "prompt" } }));
  });
  window.matchMedia("(display-mode: standalone)").addEventListener("change", emit);
}

export function useInstallState(): InstallState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => snapshot,
    () => SERVER,
  );
}

/** Shows the native install prompt. Returns true if the user accepted. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  emit();
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === "accepted";
}

export function runningStandalone() {
  return typeof window !== "undefined" && isStandalone();
}
