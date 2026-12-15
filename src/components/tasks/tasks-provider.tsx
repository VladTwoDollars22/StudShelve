"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TASKS_CHANGED_EVENT } from "@/components/composer/composer";
import { daysBetween, todayIso } from "@/lib/dates";
import { listTasks, logEvent, toggleDone } from "@/lib/db/tasks";
import type { Task } from "@/lib/db/types";
import { createClient } from "@/lib/supabase/client";
import { ensureSession } from "@/lib/supabase/session";

type Status = "loading" | "ready" | "error";

type TasksContext = {
  tasks: Task[];
  status: Status;
  /** Device-local YYYY-MM-DD; empty until mounted (avoids hydration mismatch). */
  today: string;
  /** Short-lived message after a failed Done toggle. */
  notice: string | null;
  reload: () => Promise<void>;
  setDone: (id: string, done: boolean) => void;
};

const Ctx = createContext<TasksContext | null>(null);

/** One shared task list for all screens. Reloads after saves and when the app regains focus. */
export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [today, setToday] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const db = useCallback(() => (supabaseRef.current ??= createClient()), []);

  const reload = useCallback(async () => {
    setToday(todayIso());
    try {
      await ensureSession(db());
      setTasks(await listTasks(db()));
      setStatus("ready");
    } catch {
      setStatus((s) => (s === "ready" ? s : "error"));
    }
  }, [db]);

  useEffect(() => {
    // Initial load from an external system (Supabase); state is set asynchronously.
    const first = window.setTimeout(() => void reload(), 0);
    const onChanged = () => void reload();
    const onVisible = () => document.visibilityState === "visible" && void reload();
    window.addEventListener(TASKS_CHANGED_EVENT, onChanged);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener(TASKS_CHANGED_EVENT, onChanged);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [reload]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const setDone = useCallback(
    (id: string, done: boolean) => {
      const before = tasks.find((t) => t.id === id);
      if (!before || before.done === done) return;
      const doneAt = done ? new Date().toISOString() : null;
      // Optimistic: update the UI first, roll back if the request fails.
      setTasks((list) => list.map((t) => (t.id === id ? { ...t, done, done_at: doneAt } : t)));
      toggleDone(db(), id, done).then(
        (saved) => setTasks((list) => list.map((t) => (t.id === id ? saved : t))),
        () => {
          setTasks((list) => list.map((t) => (t.id === id ? before : t)));
          setNotice("Couldn't update — check your connection and try again.");
        },
      );
      if (done) {
        const now = todayIso();
        void logEvent(db(), "done", {
          kind: before.kind,
          days_left: before.due_date ? daysBetween(now, before.due_date) : null,
        });
      }
    },
    [db, tasks],
  );

  const value = useMemo(
    () => ({ tasks, status, today, notice, reload, setDone }),
    [tasks, status, today, notice, reload, setDone],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {notice && (
        <p
          role="alert"
          className="fixed inset-x-4 top-20 z-30 mx-auto max-w-sm rounded-card bg-ink px-4 py-3 text-sm font-medium text-bg shadow-lg"
        >
          {notice}
        </p>
      )}
    </Ctx.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTasks must be used inside <TasksProvider>");
  return ctx;
}
