// Prints the test metrics. The SQL lives in docs/METRICS.md (one source of truth).
// Run: npm run metrics   (needs SUPABASE_DB_URL in .env.local; read-only queries)
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("SUPABASE_DB_URL is empty in .env.local");
  process.exit(1);
}

const doc = readFileSync(new URL("../docs/METRICS.md", import.meta.url), "utf8");
const blocks = [...doc.matchAll(/```sql\n-- name: (\w+)\n([\s\S]*?)```/g)].map((m) => ({ name: m[1], sql: m[2] }));
if (!blocks.length) {
  console.error("No SQL blocks found in docs/METRICS.md");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
let failed = 0;
try {
  await client.query("begin read only");
  for (const { name, sql } of blocks) {
    try {
      const { rows } = await client.query(sql);
      console.log(`\n${name}`);
      console.table(rows);
    } catch (err) {
      failed++;
      console.error(`\n${name}: FAILED — ${err.message}`);
      await client.query("rollback; begin read only");
    }
  }
  await client.query("rollback");
} finally {
  await client.end();
}
if (failed) process.exitCode = 1;
