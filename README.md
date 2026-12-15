# StudShelve

**Say what's due. See what's today.**

StudShelve is a voice-first deadline planner for university students, built as a Progressive Web App. A student says (or types) one sentence — *"Philosophy essay on Friday, math colloquium on Tuesday, coursework in two weeks"* — and StudShelve splits it into tasks with a subject, a type and a date, then shows what is due today, this week and per subject.

Live: **https://studshelve.vercel.app** · MVP for a university hackathon, tested with 10–15 students.

## Features

- **Voice or text input.** One phrase in English, Ukrainian, Russian or Lithuanian; relative dates ("next Friday", "через два тижні") are resolved on the server against the device's date and time zone.
- **Review before saving.** Every task is shown as an editable card; unsure dates are highlighted in yellow.
- **Three views.** Today (overdue, today, tomorrow), This week (by day, then later), Subjects (progress and next deadline).
- **Instant Done**, works without reload.
- **Installable** on Android, iPhone and desktop; the app shell opens offline.
- **No sign-up.** Each device gets an invisible anonymous account; row-level security keeps every student's data private. Audio is never stored.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS v4 · Supabase (Postgres, anonymous auth, RLS) · Google Gemini via `@google/genai` (server only) · hosted on Vercel.

## Run locally

Needs Node.js 22.15+ (the scripts use `--use-system-ca`) and a Supabase project with **anonymous sign-ins enabled** (Authentication → Sign In / Providers).

```bash
npm install
cp .env.example .env.local   # fill in the values (see below)
npm run db:migrate           # creates tables, grants and RLS policies
npm run check:supabase       # OK = anonymous sign-in works
npm run check:gemini         # OK = Gemini key works
npm run dev                  # http://localhost:3000
```

The service worker is registered only in production: use `npm run build && npm start` to test install and offline mode.

### Environment variables

| Variable | Where | What |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local`, Vercel | Project URL, e.g. `https://<ref>.supabase.co` (no `/rest/v1/`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local`, Vercel | Publishable key (`sb_publishable_…`). Never the secret key |
| `GEMINI_API_KEY` | `.env.local`, Vercel | Google AI Studio key. **Server only** — never prefix with `NEXT_PUBLIC_` |
| `GEMINI_MODEL` | `.env.local`, Vercel | Model id, default `gemini-3.8-flash` |
| `SUPABASE_DB_URL` | `.env.local` only | Session pooler connection string for migrations and scripts. **Not** for Vercel |

Secrets live only in `.env.local` (git-ignored) and in Vercel.

### Scripts

| Command | What |
| --- | --- |
| `npm run dev` / `build` / `start` / `lint` | Usual Next.js commands |
| `npm run db:migrate` | Apply new SQL files from `supabase/migrations` (`-- --status` to list) |
| `npm run check:rls` | 17 cross-user checks: one student can never see or change another's data |
| `npm run eval:dates` | Date-parsing eval: 10 phrases in 4 languages |
| `npm run check:grouping` | Today / This week / Subjects grouping checks |
| `npm run metrics` | Test metrics from `docs/METRICS.md` |

## Docs

- `docs/DEMO.md` — live demo cheat sheet (Russian)
- `docs/PRODUCT.md` — MVP spec · `docs/PLAN.md` — stages 0–8 · `docs/METRICS.md` — test metrics
- `docs/AGENT_LOG.md` — status and hand-off notes · `CLAUDE.md` — rules for contributors and agents
- `public/brand/BRAND.md` — colors, fonts and logo files
