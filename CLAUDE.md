# StudShelve — project context for agents

Voice-first deadline planner for university students (PWA). A student says one sentence about what is due; the app splits it into tasks with subject, kind and date and shows what is due today. MVP for a university hackathon, tested on 10–15 students.

**Several agents work on this repo.** Before you start, read `docs/AGENT_LOG.md` (current status, what was done, open issues). When you finish, add your entry there (see "Hand-off" below).

## Read first

1. `docs/AGENT_LOG.md` — status of every stage, decisions, open issues. **Always first.**
2. `docs/PRODUCT.md` — the MVP spec: screens, data model (SQL), `/api/parse`, Gemini system prompt.
3. `docs/PLAN.md` — stages 0–8 with "done when" criteria. Work strictly one stage at a time.
4. `public/brand/BRAND.md` — colors, fonts, logo files, contrast rules.
5. `docs/kickoff/` — the original kickoff brief (history only, do not edit).

## Owner

Vlad (GitHub `VladTwoDollars22`). Talk to him in **Russian**. Code, UI copy, comments and commits in **English**.

## Stack

- Next.js 16 (App Router, TypeScript, `src/`, alias `@/*`), Tailwind CSS v4.
- Supabase: Postgres, anonymous auth, RLS. Clients via `@supabase/ssr`.
- Google Gemini via `@google/genai` — **server only**. Model id in `GEMINI_MODEL`.
- GitHub: `VladTwoDollars22/StudShelve`, default branch `main`.
- **Not used by agents:** ClickUp and Vercel. Vlad handles Vercel himself; skip every ClickUp step in `PLAN.md`.

## Project map

| Path | What |
| --- | --- |
| `src/app/` | App Router pages: `/` Today, `/week`, `/subjects`, `/settings`. `layout.tsx` = fonts + shell |
| `src/components/` | `app-header`, `bottom-bar` (input dock + tabs), `composer/composer` (chat-style text bar + mic → `/api/parse` → Review sheet → save; fires `studshelve:tasks-changed`), `composer/use-recorder` (MediaRecorder + silence check), `review-sheet` (editable task cards, Save all / Cancel), `icons`, `page-title` (PageTitle, EmptyState), `session-status`, `session-bootstrap` (anonymous sign-in on first open, `open` event once per day, dev console helpers `window.studshelve`) |
| `src/lib/db/types.ts` | `Task`, `NewTask`, `TaskKind`, `EventType`, `Database` — keep in sync with migrations |
| `src/lib/db/tasks.ts` | `listTasks`, `createTasks`, `updateTask`, `toggleDone`, `deleteAllMyData`, `logEvent` — all take a Supabase client |
| `src/lib/supabase/session.ts` | `ensureSession()` — existing session or `signInAnonymously()` |
| `src/app/api/parse/route.ts` | `POST /api/parse`: JSON `{ text, today, tz }` or multipart `{ audio, today, tz, duration }` → `{ transcript, tasks[] }`. Needs a session (401 otherwise) |
| `src/lib/parse/gemini.ts` | **Server only.** `parsePhrase()` — system prompt, Gemini Interactions API (`store: false`, `thinking_level: "low"`), silence guard |
| `src/lib/parse/client.ts` | Browser calls `parseText()` / `parseAudio()` (adds device today + tz) |
| `src/components/tasks/` | `tasks-provider` (one shared task list for all screens: `useTasks()` → tasks, status, today, `setDone` optimistic + `done` event, reloads on `studshelve:tasks-changed` and when the app becomes visible), `task-row`, `task-section` |
| `src/components/screens/` | `today-screen`, `week-screen`, `subjects-screen` (client components used by the pages) |
| `src/lib/tasks/grouping.ts` | Pure `groupToday`, `groupWeek`, `groupSubjects`, `addDays` — tested by `npm run check:grouping` |
| `src/app/manifest.ts` + `public/sw.js` | PWA manifest (`/manifest.webmanifest`) and service worker: network-first pages with cached shell offline, cache-first `/_next/static` + `/brand`, never `/api` or Supabase. Bump `VERSION` in `sw.js` after changing its caching. Registered only in production (`npm run build && npm start`) |
| `src/lib/pwa/install.ts`, `src/components/pwa/` | Install state (`beforeinstallprompt`, standalone, iOS), `InstallButton` (header pill + Settings row + iPhone "Add to Home Screen" sheet), `PwaSetup` (SW registration + one `install` event per device) |
| `src/lib/dates.ts` | `todayIso`, `deviceTimeZone`, `formatDay` ("Fri, Dec 18"), `relativeDay`, `daysBetween` |
| `src/lib/parse/schema.ts` | zod schemas, limits (text 1000 chars, audio 2 MB / 30 s, webm/mp4), JSON schema for Gemini, `ERROR_COULDNT_HEAR` |
| `docs/METRICS.md` + `scripts/metrics.mjs` | Event list and SQL for the test metrics; `npm run metrics` runs every `-- name:` SQL block from the doc (read-only transaction) |
| `src/components/settings/` | `get-plus` (`plus_click`, "Coming soon"), `delete-data` (confirm sheet → `deleteAllMyData`, clears local flags) |
| `scripts/eval-dates.ts` | `npm run eval:dates` — 10 phrases (en/uk/ru/lt) + PRODUCT.md scenario, fixed today 2026-12-15 |
| `supabase/migrations/` | SQL migrations. **Never edit an applied file — add a new one.** Apply: `npm run db:migrate` (`-- --status` to list) |
| `scripts/db-migrate.mjs` | Migration runner over `SUPABASE_DB_URL`; tracks `supabase_migrations.schema_migrations` |
| `scripts/check-rls.mjs` | `npm run check:rls` — 17 cross-user RLS checks with two anonymous users, cleans up after itself |
| `src/lib/supabase/client.ts` | Supabase client for Client Components |
| `src/lib/supabase/server.ts` | Supabase client for Server Components / Route Handlers |
| `src/lib/supabase/proxy.ts` + `src/proxy.ts` | Session refresh on every request (Next 16 renamed `middleware` → `proxy`) |
| `scripts/check-gemini.mjs` | `npm run check:gemini` — prints OK or the error |
| `scripts/check-supabase.mjs` | `npm run check:supabase` — anonymous sign-in, prints OK or the error |
| `src/app/not-found.tsx`, `src/app/error.tsx` | Branded 404 and screen error boundary (Next 16 `retry` prop) |
| `docs/DEMO.md`, `public/qr-studshelve.{png,svg}` | Live demo cheat sheet (Russian) and QR code for https://studshelve.vercel.app |
| `public/brand/` | Logo SVGs, PWA PNG icons, `BRAND.md`. Use these files, never redraw the logo |
| `docs/` | Spec, plan, agent log |

## Next.js 16 notes

- This Next.js version is newer than most training data. Check `node_modules/next/dist/docs/` before using an API you are not sure about.
- `middleware.ts` is deprecated → use `src/proxy.ts` exporting `proxy()`.
- `cookies()`, `headers()`, `params` are async.
- Security headers and `/sw.js` no-cache headers are set in `next.config.ts` `headers()`.

## Rules

- Mobile first: 360–430 px wide, touch targets ≥ 44 px.
- **Light theme is the main and only active theme, white background** (Vlad). Do not enable auto dark mode.
- Colors only from the brand tokens (`globals.css` `@theme`): use `bg-bg`, `text-ink`, `bg-surface`, `border-border`, `text-muted`, `bg-yellow`, `bg-orange`, `rounded-card`, `rounded-pill`, `font-display`. No raw hex / Tailwind palette colors in components. Yellow `#FFD23F` and orange `#FF8A00` are never text color on white; text on them is `#111111`.
- `GEMINI_API_KEY` only in server code. Never import it into a client component, never prefix it with `NEXT_PUBLIC_`.
- Secrets live only in `.env.local` (git-ignored) and Vercel. Never commit them, never print their values, never ask Vlad to paste them in chat. New variable → add it (empty) to `.env.example` and to `.env.local` with a comment.
- Audio is never stored. Only the recognized text goes into `tasks.source_text`.
- Every table has RLS on; every query runs as the signed-in (anonymous) user.
- New tables need explicit `grant`s to `authenticated` (this Supabase project does not auto-grant) and RLS policies `to authenticated`. Run `npm run check:rls` after any DB change.
- `SUPABASE_DB_URL` (Session pooler, `aws-0-eu-central-1.pooler.supabase.com:5432`) is for migrations/scripts only. The direct `db.<ref>.supabase.co` host is IPv6-only and times out on Vlad's network.
- Out of scope for the MVP: payments, push notifications, Moodle/Classroom, groups, native apps.
- If the spec is unclear or contradicts itself — ask Vlad, do not guess.

## Local machine notes (Vlad's PC)

- Project lives at `E:\studshelve` (drive C: is full).
- **Avast antivirus intercepts HTTPS** with its own certificate. `npm run dev` therefore runs Next via `node --use-system-ca` (trusts the Windows certificate store); without it every server-side call to Supabase fails with "fetch failed / unable to verify the first certificate". Standalone scripts need the same if they fail that way.
- If npm fails with "no space left", run with `npm_config_cache=E:\dev-cache\npm` and `TEMP=TMP=E:\dev-cache\tmp`.
- `gh` CLI is not installed; git pushes as `burkenavladclaude` (collaborator with push rights). PRs can be opened through the GitHub REST API.

## Workflow per stage

1. Read `docs/AGENT_LOG.md`, then the stage in `docs/PLAN.md`.
2. Branch `stage-N-<name>` (stage 0 went straight to `main` by Vlad's request).
3. Before committing: `npm run lint` and `npm run build` must pass.
4. Commit, push, open a PR to `main`.
5. **Hand-off:** add an entry to `docs/AGENT_LOG.md` and update its status table.
6. Report to Vlad in Russian: what was done, how to check it, open issues. Wait for his OK before the next stage.

## Hand-off entry format (`docs/AGENT_LOG.md`)

```
### YYYY-MM-DD — Stage N: <name> — <agent/session>
**Done:** bullet list of what changed (files, features).
**How to check:** commands / URLs / steps.
**Decisions:** anything you chose that is not in the spec, and why.
**Open issues / next steps:** what is left, blockers, what Vlad must do.
```
