// Applies SQL files from supabase/migrations/ that are not applied yet.
// Run: npm run db:migrate          (reads SUPABASE_DB_URL from .env.local)
//      npm run db:migrate -- --status   (only list applied / pending)
// Tracks versions in supabase_migrations.schema_migrations (same table as the Supabase CLI).
// Never prints the connection string.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("Error: SUPABASE_DB_URL is empty in .env.local");
  process.exit(1);
}

const dir = path.resolve("supabase/migrations");
const files = (await readdir(dir)).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();
const statusOnly = process.argv.includes("--status");

// Supabase pooler uses its own CA; encryption stays on, certificate chain is not verified.
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  await client.query(`
    create schema if not exists supabase_migrations;
    create table if not exists supabase_migrations.schema_migrations (
      version text primary key,
      statements text[],
      name text
    );`);
  const { rows } = await client.query("select version from supabase_migrations.schema_migrations");
  const applied = new Set(rows.map((r) => r.version));

  for (const file of files) {
    const [version, ...rest] = file.replace(/\.sql$/, "").split("_");
    const name = rest.join("_");
    if (applied.has(version)) {
      console.log(`applied   ${file}`);
      continue;
    }
    if (statusOnly) {
      console.log(`pending   ${file}`);
      continue;
    }
    const sql = await readFile(path.join(dir, file), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query(
        "insert into supabase_migrations.schema_migrations (version, statements, name) values ($1, $2, $3)",
        [version, [sql], name],
      );
      await client.query("commit");
      console.log(`APPLIED   ${file}`);
    } catch (err) {
      await client.query("rollback");
      throw new Error(`${file}: ${err.message}`);
    }
  }
  console.log("OK");
} catch (err) {
  console.error("Error:", err.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
