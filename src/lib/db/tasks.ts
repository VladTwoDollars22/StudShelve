// Data access for tasks and events. Every function takes a Supabase client, so it works
// from Client Components (lib/supabase/client) and server code (lib/supabase/server).
// RLS guarantees each call only sees and changes the current user's rows.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, EventType, Json, NewTask, Task, TaskPatch } from "./types";

export type Db = SupabaseClient<Database>;

function fail(action: string, error: { message: string }): never {
  throw new Error(`${action}: ${error.message}`);
}

/** All of the user's tasks: by due date (no date last), then newest first. */
export async function listTasks(db: Db): Promise<Task[]> {
  const { data, error } = await db
    .from("tasks")
    .select("*")
    .order("due_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) fail("listTasks", error);
  return data;
}

export async function createTasks(db: Db, tasks: NewTask[]): Promise<Task[]> {
  if (tasks.length === 0) return [];
  const { data, error } = await db.from("tasks").insert(tasks).select();
  if (error) fail("createTasks", error);
  return data;
}

export async function updateTask(db: Db, id: string, patch: TaskPatch): Promise<Task> {
  const { data, error } = await db.from("tasks").update(patch).eq("id", id).select().single();
  if (error) fail("updateTask", error);
  return data;
}

export async function toggleDone(db: Db, id: string, done: boolean): Promise<Task> {
  return updateTask(db, id, { done, done_at: done ? new Date().toISOString() : null });
}

/** Deletes every task and event of the current user. The anonymous account itself stays. */
export async function deleteAllMyData(db: Db): Promise<void> {
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) throw new Error("deleteAllMyData: no session");
  const tasks = await db.from("tasks").delete().eq("user_id", user.id);
  if (tasks.error) fail("deleteAllMyData (tasks)", tasks.error);
  const events = await db.from("events").delete().eq("user_id", user.id);
  if (events.error) fail("deleteAllMyData (events)", events.error);
}

/** Metrics event. Never throws: a lost metric must not break the app. */
export async function logEvent(db: Db, type: EventType, meta?: Json): Promise<void> {
  const { error } = await db.from("events").insert({ type, meta: meta ?? null });
  if (error) console.warn("logEvent failed:", error.message);
}
