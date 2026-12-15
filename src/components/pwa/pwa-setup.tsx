"use client";

import { useEffect } from "react";
import { logEvent } from "@/lib/db/tasks";
import { runningStandalone } from "@/lib/pwa/install";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";

export const INSTALL_LOGGED_KEY = "studshelve:install-logged";

function platform() {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

async function logInstallOnce(via: "prompt" | "standalone") {
  try {
    if (localStorage.getItem(INSTALL_LOGGED_KEY)) return;
    localStorage.setItem(INSTALL_LOGGED_KEY, new Date().toISOString());
  } catch {
    // Private mode without storage: still log.
  }
  const db = createClient();
  await ensureSession(db);
  await logEvent(db, "install", { via, platform: platform() });
}

/**
 * Registers the service worker (production only) and logs the `install` event:
 * after the native prompt is accepted, or on the first launch as an installed app
 * (the only signal on iPhone, where installs happen through the Share menu).
 */
export function PwaSetup() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch((err) => console.warn("Service worker registration failed:", err));
    }

    if (runningStandalone()) void logInstallOnce("standalone");
    const onInstalled = () => void logInstallOnce("prompt");
    window.addEventListener("studshelve:installed", onInstalled);
    return () => window.removeEventListener("studshelve:installed", onInstalled);
  }, []);

  return null;
}
