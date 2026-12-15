"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "checking" | "ready" | "no-env" | "error";

/** Stage 0 smoke test: makes sure the browser gets an anonymous Supabase session. */
export function SessionStatus() {
  const hasEnv = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const [status, setStatus] = useState<Status>(hasEnv ? "checking" : "no-env");

  useEffect(() => {
    if (!hasEnv) return;
    const supabase = createClient();
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) return setStatus("ready");
      const { error } = await supabase.auth.signInAnonymously();
      setStatus(error ? "error" : "ready");
    })();
  }, [hasEnv]);

  const text: Record<Status, string> = {
    checking: "Connecting…",
    ready: "Session ready.",
    "no-env": "Supabase is not configured yet.",
    error: "Couldn't start a session.",
  };

  return <p className="text-sm text-[var(--color-muted)]">{text[status]}</p>;
}
