// Stage 2 check: Row Level Security isolates anonymous users from each other.
// Run: npm run check:rls   (reads .env.local; needs the migration applied)
// Creates two anonymous users A and B, runs cross-user attacks, prints PASS/FAIL per check.
// If SUPABASE_DB_URL is set, the two test users (and their rows) are deleted afterwards.
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Error: Supabase URL or key is empty in .env.local");
  process.exit(1);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail && !ok ? ` — ${detail}` : ""}`);
};

async function anonUser() {
  const db = createClient(url, key, opts);
  const { data, error } = await db.auth.signInAnonymously();
  if (error) throw new Error(`signInAnonymously: ${error.message}`);
  return { db, id: data.user.id };
}

const A = await anonUser();
const B = await anonUser();

try {
  // A creates a task; user_id comes from auth.uid() by default.
  const created = await A.db
    .from("tasks")
    .insert({ subject: "RLS test", title: "Secret essay", kind: "essay", due_date: "2026-12-18" })
    .select()
    .single();
  check("A creates a task", !created.error, created.error?.message);
  const taskId = created.data?.id;
  check("task.user_id = A", created.data?.user_id === A.id);

  const forged = await A.db.from("tasks").insert({ subject: "x", title: "x", user_id: B.id });
  check("A cannot create a task as B", Boolean(forged.error));

  const bList = await B.db.from("tasks").select("id");
  check("B does not see A's tasks", !bList.error && !bList.data.some((t) => t.id === taskId));

  const bById = await B.db.from("tasks").select("id").eq("id", taskId);
  check("B cannot read A's task by id", !bById.error && bById.data.length === 0);

  const bUpdate = await B.db.from("tasks").update({ title: "hacked" }).eq("id", taskId).select();
  check("B cannot update A's task", !bUpdate.error && bUpdate.data.length === 0);

  const bSteal = await B.db.from("tasks").update({ user_id: B.id }).eq("id", taskId).select();
  check("B cannot take over A's task", !bSteal.error && bSteal.data.length === 0);

  const bDelete = await B.db.from("tasks").delete().eq("id", taskId).select();
  check("B cannot delete A's task", !bDelete.error && bDelete.data.length === 0);

  const aStill = await A.db.from("tasks").select("title").eq("id", taskId).single();
  check("A's task is intact", aStill.data?.title === "Secret essay");

  const aMove = await A.db.from("tasks").update({ user_id: B.id }).eq("id", taskId).select();
  check("A cannot give the task to B", Boolean(aMove.error) || aMove.data.length === 0);

  const anon = createClient(url, key, opts);
  const noSession = await anon.from("tasks").select("id");
  check("No session → no tasks", Boolean(noSession.error) || noSession.data.length === 0);

  // events
  const ev = await A.db.from("events").insert({ type: "parse", meta: { test: true } }).select().single();
  check("A logs an event", !ev.error, ev.error?.message);

  const bEvents = await B.db.from("events").select("id");
  check("B does not see A's events", !bEvents.error && !bEvents.data.some((e) => e.id === ev.data?.id));

  const evForged = await B.db.from("events").insert({ type: "parse", user_id: A.id });
  check("B cannot log an event as A", Boolean(evForged.error));

  const evDelete = await B.db.from("events").delete().eq("id", ev.data?.id).select();
  check("B cannot delete A's events", !evDelete.error && evDelete.data.length === 0);

  const badKind = await A.db.from("tasks").insert({ subject: "x", title: "x", kind: "party" });
  check("Unknown kind is rejected", Boolean(badKind.error));

  // A cleans up through RLS (same path as "Delete all my data").
  const delT = await A.db.from("tasks").delete().eq("user_id", A.id);
  const delE = await A.db.from("events").delete().eq("user_id", A.id);
  check("A deletes own data", !delT.error && !delE.error);
} finally {
  if (process.env.SUPABASE_DB_URL) {
    const client = new pg.Client({
      connectionString: process.env.SUPABASE_DB_URL,
      ssl: { rejectUnauthorized: false },
    });
    try {
      await client.connect();
      await client.query("delete from auth.users where id = any($1::uuid[]) and is_anonymous", [[A.id, B.id]]);
      console.log("Cleanup: test users removed.");
    } catch (err) {
      console.warn("Cleanup skipped:", err.message);
    } finally {
      await client.end().catch(() => {});
    }
  } else {
    console.log("Cleanup: two anonymous test users stay in Auth → Users (SUPABASE_DB_URL not set).");
  }
}

const passed = results.filter(Boolean).length;
console.log(`\n${passed} of ${results.length} checks passed`);
if (passed !== results.length) process.exitCode = 1;
