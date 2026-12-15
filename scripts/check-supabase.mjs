// Stage 0 check: Supabase anonymous sign-in. Prints only "OK" or the error text.
// Run: npm run check:supabase   (reads .env.local)
// Needs "Allow anonymous sign-ins" on: Dashboard → Authentication → Sign In / Providers.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Error: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is empty in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await supabase.auth.signInAnonymously();

if (error) {
  console.error("Error:", error.message);
  process.exit(1);
}
console.log(`OK (anonymous user: ${data.user?.id ? "created" : "missing"})`);
