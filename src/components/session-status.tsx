"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";

type Status = "checking" | "ready" | "error";

/** Settings line that shows whether the anonymous session is up. */
export function SessionStatus() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    ensureSession(createClient()).then(
      () => setStatus("ready"),
      () => setStatus("error"),
    );
  }, []);

  const text: Record<Status, string> = {
    checking: "Connecting…",
    ready: "Session ready.",
    error: "Couldn't start a session.",
  };

  return <p className="text-sm text-muted">{text[status]}</p>;
}
