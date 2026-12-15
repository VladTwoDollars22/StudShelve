import type { Db } from "@/lib/db/tasks";

let pending: Promise<string> | null = null;

/**
 * Makes sure the browser has a Supabase session; signs in anonymously on first open.
 * Returns the user id. Parallel calls share one sign-in.
 */
export function ensureSession(db: Db): Promise<string> {
  pending ??= (async () => {
    const { data } = await db.auth.getSession();
    if (data.session) return data.session.user.id;
    const { data: signIn, error } = await db.auth.signInAnonymously();
    if (error || !signIn.user) throw new Error(error?.message ?? "Anonymous sign-in failed");
    return signIn.user.id;
  })().finally(() => {
    pending = null;
  });
  return pending;
}
