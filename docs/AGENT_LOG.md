# Agent log — StudShelve

Shared hand-off notes for every agent working on this repo. **Read this first, append your entry at the end when you finish, and keep the status table current.** Format: see `CLAUDE.md` → "Hand-off entry format".

## Status

| Stage | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Connections & scaffold | ✅ Done | `check:gemini` OK, `check:supabase` OK (anonymous sign-in works, publishable key) |
| 1 | Design system & app shell | ✅ Done | Merged to `main` (PR #1). Light theme only (Vlad) |
| 2 | Database & anonymous auth | ✅ Done | Merged to `main` (PR #2). Migrations applied; `check:rls` 17/17 |
| 3 | Gemini parsing `/api/parse` | ✅ Done | Merged to `main` (PR #3). `eval:dates` 10/10 |
| 4 | Voice, text chat & review sheet | ✅ Done | Merged to `main` (PR #4). Real-phone voice test pending (Vlad) |
| 5 | Today / This week / Subjects | ✅ Done | Merged to `main` (PR #5). `check:grouping` 15/15 |
| 6 | PWA install | ✅ Done | Merged to `main` (PR #6). Real-device install test pending (Vlad) |
| 7 | Metrics & "Get Plus" | ✅ Done | Merged to `main` (PR #7). `npm run metrics` |
| 8 | Polish & demo | 🟡 PR open, waiting for Vlad's OK | Branch `stage-8-polish`. Vlad runs `docs/DEMO.md` on real phones |

## Open issues (global)

- [ ] **Next.js 16.5.2** (December security release) was announced but not yet on npm on 2026-12-15 — project pinned to `16.5.1`. Bump `next` and `eslint-config-next` to the latest 16.x when available: `npm i next@latest eslint-config-next@latest`.
- [ ] GitHub repo `VladTwoDollars22/StudShelve` is **public**; `PLAN.md` asked for private. Vlad decides (only the owner can change it).
- [ ] Vercel is set up by Vlad himself (not by agents). The mic needs HTTPS → needed by stage 4 for phone testing.
- [ ] **Theme:** Vlad, 2026-12-15: "light theme is the main one, white background — important". The dark palette is kept in `globals.css` under `[data-theme="dark"]` but is NOT applied by `prefers-color-scheme`. Do not turn auto-dark on without asking Vlad.
- [x] Supabase anonymous sign-ins enabled by Vlad (2026-12-15). Key in `NEXT_PUBLIC_SUPABASE_ANON_KEY` is a **publishable** key (`sb_publishable_…`).
- [ ] **Text chat input (Vlad, 2026-12-15):** typing is a first-class input next to voice — a chat-style input bar ("Type what's due…", send button, Enter) always visible near the mic, same `/api/parse` → Review sheet. Added to PLAN.md stage 4 and PRODUCT.md.
- [ ] **No video (Vlad, 2026-12-15):** stage 8 `docs/DEMO.md` is a short written cheat sheet for a live demo only; do not make or script a video.
- [ ] **Auth decision (Vlad, 2026-12-15):** no login screens. Keep invisible Supabase anonymous auth + RLS as in PRODUCT.md. Discussed hardening (Turnstile captcha on anonymous sign-in, rate limit on `/api/parse`) — not decided yet; ask Vlad before adding.
- [x] **Migrations:** agents apply SQL via `SUPABASE_DB_URL` (Session pooler URI in `.env.local`) with `npm run db:migrate`. Server-side scripts/agents only — never in app code, never in Vercel, never print it.
- [x] PR #2 merged — live DB and `main` are in sync.
- [x] **Stage 4 added the client-side silence check** (`use-recorder.ts`, RMS > 0.02 for ≥ 300 ms, otherwise not sent). Original note: measure input level while recording (Web Audio `AnalyserNode`, RMS) and do not send a recording with no voice — show `ERROR_COULDNT_HEAR`. On pure silence Gemini sometimes invents a phrase (~1 of 3 tries) even with the server-side `speech_detected` guard.
- [ ] `/api/parse` latency: 2.5–5 s for one task, ~5–8 s for the 3-task scenario (target in PRODUCT.md: 2–4 s). `thinking_level: "minimal"` is not supported by `gemini-3.8-flash`. Options if needed: a Flash-Lite model, streaming. Ask Vlad.
- [ ] Real spoken audio not tested by an agent (no microphone/TTS capture). Vlad tests it in stage 4.

---

## Entries

### 2026-12-15 — Stage 0: Connections & scaffold — Claude Code (desktop session)

**Done:**
- Next.js 16.5.1 project via `create-next-app` (TypeScript, App Router, Tailwind v4, ESLint, `src/`, `@/*`).
- Kickoff package copied: `brand/` → `public/brand/`, `docs/PRODUCT.md` + `docs/PLAN.md` → `docs/`, original `START_PROMPT.md` and kickoff `CLAUDE.md` → `docs/kickoff/`.
- New root `CLAUDE.md` (agent context, rules, project map, hand-off format) + `AGENTS.md` pointer + this log.
- Supabase: `@supabase/supabase-js`, `@supabase/ssr`; `src/lib/supabase/{client,server,proxy}.ts`, `src/proxy.ts` (session refresh).
- Gemini: `@google/genai`; `scripts/check-gemini.mjs` (`npm run check:gemini`), default model `gemini-3.8-flash`.
- `scripts/check-supabase.mjs` (`npm run check:supabase`) — anonymous sign-in test.
- Start page: lockup logo + client-side anonymous session status ("Session ready.").
- Brand CSS variables in `globals.css`, metadata title/icons from `public/brand/`.
- `.env.example` (committed) and `.env.local` template with comments (git-ignored); `.gitignore` keeps `.env*` out except `.env.example`.
- Pushed straight to `main` (Vlad's request for stage 0).

**How to check:**
1. Vlad fills `.env.local` (all fields are described inside it).
2. `npm run check:supabase` → `OK`; `npm run check:gemini` → `OK (model: gemini-3.8-flash)`.
3. `npm run dev` → http://localhost:3000 shows the logo and "Session ready.".
4. `npm run lint` and `npm run build` pass (verified without keys).

**Decisions:**
- ClickUp and Vercel skipped by Vlad's instruction.
- Project on `E:\studshelve` because drive C: has 0 MB free.
- Fonts (Space Grotesk / Inter) left for stage 1 together with the design system.
- Model `gemini-3.8-flash`: listed as stable Flash in Google AI model docs on 2026-12-15.

**Open issues / next steps:**
- Vlad: fill `.env.local`, enable anonymous sign-ins in Supabase, run both checks.
- Then stage 1 (design system & app shell) on branch `stage-1-design-shell`.

### 2026-12-15 — Stage 0 follow-up: keys check — Claude Code (desktop session)

**Done:** Vlad filled `.env.local`. `npm run check:gemini` → `OK (model: gemini-3.8-flash)`. `NEXT_PUBLIC_SUPABASE_URL` had an extra `/rest/v1/` path → trimmed to `https://<ref>.supabase.co` in `.env.local` (Vercel must use the same short URL). `npm run check:supabase` now reaches Supabase but answers "Anonymous sign-ins are disabled".
**Open issues / next steps:** Vlad enables anonymous sign-ins, then `npm run check:supabase` → OK.

### 2026-12-15 — Stage 1: Design system & app shell — Claude Code (desktop session)

**Done:**
- `src/app/globals.css`: brand tokens as Tailwind v4 `@theme` → utilities `bg-bg`, `text-ink`, `bg-yellow`, `bg-orange`, `bg-surface`, `border-border`, `text-muted`, `rounded-card`, `rounded-pill`, `font-display`. Light theme only; `color-scheme: light`.
- Fonts via `next/font/google`: Inter (`--font-inter`, body, latin + latin-ext + cyrillic) and Space Grotesk 600/700 (`--font-space-grotesk`, `h1–h3` and `font-display`).
- Shell in `src/app/layout.tsx`: `src/components/app-header.tsx` (sticky, lockup logo → `/`, Settings icon → `/settings`) and `src/components/bottom-bar.tsx` (client; centered 72 px orange mic button with black icon above a 3-tab nav Today / This week / Subjects; active tab = yellow pill + ink text). Safe-area insets for iPhone.
- `src/components/icons.tsx` — inline SVG icons (no icon library).
- `src/components/page-title.tsx` — `PageTitle` and `EmptyState` placeholders.
- Pages: `/` (Today, empty state from PRODUCT.md), `/week`, `/subjects`, `/settings` (Install / Delete — disabled "Soon", privacy note, Supabase session status).
- `session-status.tsx` moved to `src/components/`, shown only on Settings.
- Favicon (SVG + 192 PNG) and apple-touch-icon from `public/brand/` via `metadata.icons`; `viewport`: theme color `#FFFFFF`, `viewportFit: cover`.
- `.claude/launch.json` — `studshelve-dev` (npm run dev, port 3000) for the in-app browser preview.

**How to check:** `npm run dev` → http://localhost:3000, DevTools device mode 360 / 375 / 430 px. Checked by the agent: no horizontal scroll, all tap targets ≥ 44 px (mic 72, tabs 120×64, settings 44×44), white background, fonts load. Lint and build pass.

**Decisions:**
- Mic button sits centered *above* the tab bar (not inside it): 3 tabs + a center button cannot be symmetric, and stage 4 puts "Or type it…" next to the mic in this same dock.
- Dark theme not auto-applied (Vlad's instruction) — this replaces PLAN.md stage 1's "dark theme via prefers-color-scheme".
- Mic button has no action yet (stage 4).

**Open issues / next steps:** Vlad reviews the PR and the look on a real phone. Next: stage 2 (DB migration + anonymous auth) on `stage-2-database-auth`; it needs anonymous sign-ins enabled and the SQL applied in the Supabase dashboard (or a Management API token).

### 2026-12-15 — Stage 2: Database & anonymous auth — Claude Code (desktop session)

**Done:**
- `supabase/migrations/20261215120000_init.sql` — `tasks` and `events` from PRODUCT.md, RLS on, policies `to authenticated` with `(select auth.uid())`, indexes `(user_id, due_date)` / `(user_id, created_at)`. **Applied** to Supabase.
- `supabase/migrations/20261215130000_grants.sql` — explicit grants: `authenticated` gets CRUD on `tasks`, select/insert/delete on `events`; `anon` gets nothing. **Applied.**
- `scripts/db-migrate.mjs` + `npm run db:migrate` (uses `pg`, dev dependency) — applies pending files in a transaction, records them in `supabase_migrations.schema_migrations` (Supabase CLI-compatible).
- `src/lib/db/types.ts` (Task, NewTask, TaskPatch, TaskKind, EventType, Database) and `src/lib/db/tasks.ts` (`listTasks`, `createTasks`, `updateTask`, `toggleDone`, `deleteAllMyData`, `logEvent`).
- Supabase clients are typed with `Database`.
- `src/lib/supabase/session.ts` `ensureSession()` + `src/components/session-bootstrap.tsx` in the root layout: anonymous sign-in on first open, session in cookies via `@supabase/ssr`. In `npm run dev` the console has `window.studshelve` (`userId`, `listTasks`, `createTasks`, `updateTask`, `toggleDone`, `deleteAllMyData`, `logEvent`).
- `scripts/check-rls.mjs` + `npm run check:rls` — 17 checks with two anonymous users (read / update / take over / delete / forge user_id / events / no session / bad kind); deletes the test users through `SUPABASE_DB_URL`.

**How to check:**
- `npm run db:migrate -- --status` → both files `applied`.
- `npm run check:rls` → `17 of 17 checks passed` (verified).
- `npm run dev`, open the site, DevTools console: `await studshelve.createTasks([{ subject: "Math", title: "Lab 3", kind: "lab", due_date: "2026-12-18" }])` → the row is in Supabase Table Editor → `tasks` with your anonymous `user_id`. Verified by the agent (task + event created, same user after reload, `deleteAllMyData` → 0 tasks).

**Decisions:**
- Added `delete own events` policy (not in PRODUCT.md) — needed by "Delete all my data" (stage 7).
- Added the grants migration: without it every request failed with "permission denied for table tasks".
- Anonymous sign-in happens client-side (bots without JS do not create users), not in `proxy.ts`.
- `SUPABASE_DB_URL` was the direct host (IPv6-only, timed out) → switched in `.env.local` to the Session pooler `aws-0-eu-central-1.pooler.supabase.com:5432`, user `postgres.<ref>`, same password.
- `pg` connects with TLS but without CA verification (`rejectUnauthorized: false`) — Supabase pooler uses its own CA. Acceptable for dev scripts; could pin Supabase's CA cert later.
- Branch `stage-2-database-auth` is based on `stage-1-design-shell` (PR #1 not merged yet), so PR #2 shows stage 1 commits until #1 is merged.

**Open issues / next steps:** Vlad merges PR #1, then PR #2. Next: stage 3 (`/api/parse` with Gemini) on `stage-3-gemini-parse`.

### 2026-12-15 — Stage 3: Gemini parsing — Claude Code (desktop session)

**Done:**
- `POST /api/parse` (`src/app/api/parse/route.ts`): JSON `{ text, today, tz }` or multipart `{ audio, today, tz, duration }` → `{ transcript, tasks: [{ subject, title, kind, due_date, date_confidence }] }`. Requires a Supabase session (401 otherwise). Errors are JSON `{ error }` with user-facing English messages; model failures → 502 `Couldn't hear that — try again or type it`. Phrase and audio are never logged.
- Limits: text 1–1000 chars; audio `audio/webm` or `audio/mp4`, ≤ 2 MB, client-reported `duration` ≤ 30 s; `today` must be a real `YYYY-MM-DD`, `tz` a valid IANA zone.
- `src/lib/parse/gemini.ts`: system prompt from PRODUCT.md (+ transcript and silence rules), Gemini **Interactions API** (`ai.interactions.create`, recommended by `@google/genai` v3), `store: false` (Google does not keep the request), `temperature: 0`, `thinking_level: "low"`, JSON-schema structured output. Response validated with zod (`src/lib/parse/schema.ts`); unknown kind → `other`, bad date → `null`, no date → `date_confidence: low`.
- Silence guard: model returns `speech_detected`; for audio without speech the server returns `transcript: ""` and `tasks: []`.
- `scripts/eval-dates.ts` → `npm run eval:dates` (runs with `tsx`).
- `npm run dev` now uses `node --use-system-ca` (Avast HTTPS interception, see CLAUDE.md).
- New deps: `zod`, dev `tsx`.

**How to check:**
- `npm run eval:dates` → `10 of 10 dates correct` and `Scenario (PRODUCT.md): OK — 3 tasks` (verified twice).
- `npm run dev`, then in the browser console:
  `await (await fetch("/api/parse", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: "у п'ятницю здати есе з філософії, у вівторок колоквіум з математики, через два тижні курсова", today: "2026-12-15", tz: "Europe/Vilnius" }) })).json()`
- Verified by the agent through the dev server: scenario 3×200 with correct dates; validation 400s (empty, > 1000 chars, bad tz, bad date); 401 without session; 413 (> 2 MB, duration 45 s); 415 (audio/wav); synthetic webm audio accepted; tone/noise → no tasks.

**Decisions:**
- `transcript` added to the model response — needed for `tasks.source_text` (spec: store only recognized text).
- `speech_detected` added to the model schema (not returned to the client) — Gemini hallucinated tasks from a pure tone.
- `/api/parse` requires a session — protects the Gemini quota; the app always has one (SessionBootstrap). No rate limit yet (ask Vlad).
- Interactions API instead of legacy `models.generateContent`.

**Open issues / next steps:** see "Open issues" above (silence check in stage 4, latency, real audio test). Next: stage 4 (recording + Review sheet) on `stage-4-voice-review`.

### 2026-12-15 — Stage 4: Voice, text chat & review sheet — Claude Code (desktop session)

**Done:**
- Input dock above the tabs (`src/components/composer/composer.tsx`): chat-style bar "Type what's due…" (auto-grows to ~4 lines, Enter sends, Shift+Enter new line, send button appears when there is text, max 1000 chars) + 64 px orange mic button on the right. States: idle / "Listening… 0:05" with a live level bar / "Reading…" spinner. Status line above the bar (`aria-live`) for errors and "Saved — 3 tasks added.".
- `use-recorder.ts`: MediaRecorder (webm, or mp4 on iPhone), second tap stops, auto-stop at 30 s, **silence check** (RMS > 0.02 for ≥ 300 ms or the recording is not sent → "Couldn't hear that — try again or type it"). Audio only in memory. Clear messages for blocked mic, no mic, non-https, unsupported browser.
- `review-sheet.tsx`: bottom sheet "Got it — N tasks found.", one card per task with editable subject, title, kind (select), date (native date picker, shown as "Fri, Dec 18"), remove button. Low-confidence dates are yellow + "Check the date — tap it to change." until edited. Save all / Cancel / Escape / backdrop. Cancel keeps the typed text.
- Save: `createTasks` with `source_text` = transcript; events `parse` {mode, tasks, ms}, `save` {mode, count, found, edited_dates}, `edit_date` {from, to, confidence} per changed date. Then `studshelve:tasks-changed` window event + `router.refresh()` (stage 5 lists should listen).
- `src/lib/dates.ts`, `src/lib/parse/client.ts` (adds device today + IANA tz).
- `globals.css` base styles moved into `@layer base` so utilities like `outline-none` win.

**How to check:**
- `npm run dev` → type "у п'ятницю здати есе з філософії, у вівторок колоквіум з математики, наступного тижня лаба з фізики" + Enter → 3 cards (lab = Mon, yellow) → change a date → Save all → rows in Supabase `tasks`, events `parse`, `save`, `edit_date`.
- Real voice: only on a phone/computer with a mic; on a phone it needs HTTPS (Vercel URL).
- Verified by the agent in the browser at 360/375 px: text flow end-to-end (DB rows + 3 events checked), silence not sent (0 requests), tone sent → server says no speech → message, blocked mic message, "No tasks found" for small talk, Escape closes and keeps text, all sheet targets ≥ 44 px, no horizontal scroll. Real microphone speech **not** tested (no mic in the agent's browser). Test rows were deleted afterwards.

**Decisions:**
- Mic moved from "centered above the tabs" to the right of the text bar (chat layout; Vlad asked for text chat on par with voice). Still 64 px orange with black icon.
- `edit_date` is logged at save time (only for tasks that were actually saved), not on every change.
- Date field uses the native `<input type="date">` (best picker on iOS/Android).

**Open issues / next steps:** Vlad tests voice on a real phone via the Vercel URL. Stage 5 (Today / This week / Subjects lists) on `stage-5-screens`; listen to `studshelve:tasks-changed`.

### 2026-12-15 — Stage 5: Today / This week / Subjects — Claude Code (desktop session)

**Done:**
- `src/lib/tasks/grouping.ts` (pure): Today = Overdue (open, past) / Today (open first, then done) / Tomorrow; This week = next 7 days by day (only days with tasks), then Later (> today+6), then No date; Subjects = one card per subject (case-insensitive merge, most frequent spelling shown), done/total, next open deadline ≥ today, overdue count, sorted by nearest deadline.
- `scripts/check-grouping.ts` → `npm run check:grouping` (15 checks, no network).
- `TasksProvider` in the root layout: loads tasks once (client side, after `ensureSession`), shared by all screens; reloads on `studshelve:tasks-changed` (fired by the composer after Save all) and on `visibilitychange` (also refreshes `today` after midnight). `setDone` is optimistic with rollback + toast "Couldn't update…"; logs `done` {kind, days_left}.
- UI: `TaskRow` (48 px checkbox target, title, "Subject · Kind", date "Fri, Dec 18" or orange **Overdue** pill; done = struck through, muted), `TaskSection`, skeleton and error-with-retry states. Screens in `src/components/screens/`; pages are thin wrappers.
- Today subtitle = today's date; This week subtitle "3 things due this week."; empty states kept from PRODUCT.md.

**How to check:** `npm run check:grouping` → 15/15. `npm run dev` → add tasks via the text bar (or `studshelve.createTasks(...)` in the console) → they show on all three tabs without reload; tick a checkbox → instant strike-through, stays after reload.

**Verified by the agent (375 px):** seeded 7 tasks (overdue / today ×2 / tomorrow / +3 / +14 / no date) → all three screens correct (screenshots); Done toggle updates UI in 8 ms and is saved in Supabase; a task saved through the text bar appeared on Subjects 0.4 s after Save all, without reload; last list item stays visible above the input dock. Test data deleted afterwards.

**Decisions:**
- Data is loaded client-side, not in Server Components: the anonymous session is created in the browser on first open, so the first server render would have no user.
- Overdue only on Today (spec: This week = 7 days + Later). Tasks without a date go to a "No date" group on This week (spec did not say where).
- Swipe-to-done not implemented — the checkbox covers it (spec says "checkbox or swipe").

**Open issues / next steps:** Stage 6 (PWA install) on `stage-6-pwa`.

### 2026-12-15 — Stage 6: PWA install — Claude Code (desktop session)

**Done:**
- `src/app/manifest.ts` → `/manifest.webmanifest`: StudShelve, standalone, portrait, start_url `/`, white theme/background, icons 192/512 `any` + maskable 512 from `public/brand/png`. `appleWebApp` metadata in the layout (iPhone full-screen, title, apple-touch-icon already there).
- `public/sw.js`: pages network-first (fresh deploys), cached copy when offline; `/_next/static` and `/brand` cache-first. On install it caches `/`, `/week`, `/subjects`, `/settings` and every CSS/JS file those pages refer to; each online page visit caches its files too. `/api/*` and Supabase are never cached. Old caches dropped on activate (`VERSION`).
- `next.config.ts` `headers()`: `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (mic only for self), and no-cache + CSP for `/sw.js` (per Next 16 PWA guide).
- `src/lib/pwa/install.ts`: captures `beforeinstallprompt` at module load, tracks standalone mode and `appinstalled`, detects iPhone/iPad (incl. iPadOS reporting as Mac).
- `InstallButton`: black "Install" pill in the header (hidden when installed or not installable) and a row in Settings ("Installed" / "Use Chrome, Edge or Safari to install"). On iPhone it opens a bottom sheet: Share → Add to Home Screen → Add.
- `PwaSetup` (root layout): registers the SW in production only; logs `install` {via: prompt|standalone, platform} once per device (localStorage flag). On iPhone the only signal is the first launch from the Home Screen.
- `npm start` now also runs with `--use-system-ca` (Avast). `.claude/launch.json` has `studshelve-prod` (port 3001) for testing the SW.

**How to check:** `npm run build && npm start` → open http://localhost:3000 in Chrome → DevTools › Application: manifest without errors, SW activated, two `studshelve-*` caches. Stop the server and reload → the app shell still opens. On the real Vercel URL: Android/desktop Chrome → "Install" in the header; iPhone Safari → "Install" → follow the sheet.

**Verified by the agent (360 px, production build):** manifest served with all 3 icons (200, image/png); SW active and controlling the page, `/sw.js` served with `no-cache`; first visit cached 9 shell entries + 20 static files; server stopped → `/week` opened from cache with styles, logo and tab bar. Simulated `beforeinstallprompt` → header pill visible (44 px tall, no overflow at 360 px), click calls the prompt and hides the pill, `appinstalled` → Settings shows "Installed" and the `install` event reached Supabase (test event deleted afterwards).

**Not verified:** the real Chrome install dialog (needs HTTPS — Vercel), the iPhone sheet (agent browser can't pretend to be Safari on iOS), real Home Screen icon.

**Decisions:**
- Kept a custom Install button even though the Next guide calls `beforeinstallprompt` non-cross-browser: the plan asks for it, and iPhone gets its own hint.
- Offline shows the app shell; task data needs the network (spec: "данные — когда сеть есть"). Without network the screens show "Couldn't load your tasks" with Try again.
- SW is not registered in `npm run dev` to avoid stale caches during development.

**Open issues / next steps:** Vlad: install on Android, iPhone and desktop from the Vercel URL. Stage 7 (metrics, Get Plus, Delete all my data).

### 2026-12-15 — Stage 7: Metrics & "Get Plus" — Claude Code (desktop session)

**Done:**
- Settings: "StudShelve Plus" card with **Get Plus — €9 / semester** (yellow) → `plus_click` event + "Coming soon — we'll let you know." No payment.
- Settings: **Delete all my data** → confirmation sheet ("This can't be undone", Cancel / Delete everything, Esc closes) → deletes all own tasks and events, clears local `install`/`open` flags, refreshes the task lists, shows "Done — all your tasks and history are deleted."
- New event `open` (first open per device per local day, `meta.standalone`), migration `20261215140000_open_event.sql` (applied) extends `events_type_check`; `EVENT_TYPES` updated.
- `save` event now carries `input_ms`: first keystroke / mic tap → Save all (metric "time to add < 20 s").
- `docs/METRICS.md`: event table + SQL for every PRODUCT.md metric (overview, time to add, tasks without date edit, installed, next-day return, Get Plus, parse speed by mode). `npm run metrics` runs those SQL blocks straight from the doc in a read-only transaction.
- Privacy note in Settings now also mentions anonymous usage events.

**How to check:** `npm run metrics` → 7 tables with numbers. In the app: add a task, tick it, tap Get Plus → rerun `npm run metrics`. Settings → Delete all my data → confirm → lists empty.

**Verified by the agent (360 px, dev):** clean user → open, typed phrase (2 tasks), Done, Get Plus → events `open, parse, save{input_ms: 11744, edited_dates: 0}, done, plus_click`; `npm run metrics` returned numbers for every query (time to add 11.7 s, 100% without date edit, 1 Plus click). Next-day query checked inside a rolled-back transaction (events moved to yesterday → 0%, + open today → 100%). Delete all my data from the UI → 0 tasks, 0 events in the DB. `check:rls` 17/17.

**Decisions:**
- Added the `open` event (not in the PRODUCT.md list): without it a student who only opens the app to look at deadlines would not count as "came back next day".
- "Installed" = `install` event or any `open` with `standalone: true` (covers iPhone).
- Metrics count one anonymous account = one device; Delete all my data keeps the anonymous account (only data is removed).
- Get Plus logs every tap; the report shows both clicks and distinct users.

**Open issues / next steps:** Parse latency in this run was 10.3 s (Gemini; was 2.5–8 s before) — consider Flash-Lite. Before the real test, wipe agent test data (DB is empty now). Stage 8 (polish, README, DEMO.md, QR).

### 2026-12-15 — Stage 8: Polish & demo — Claude Code (desktop session)

**Done:**
- Branded `not-found.tsx` (the default Next 404 was a black page) and `error.tsx` (screen error boundary with Try again, uses Next 16 `retry`).
- Task titles show up to 2 lines instead of being cut to one (long Ukrainian/Russian titles).
- `README.md` (English): what it is, features, stack, run locally, env variables table, scripts.
- `docs/DEMO.md` (Russian): prep checklist, 9-step script with what to say, three tested phrases (voice uk, text en, voice ru), fallbacks, FAQ. No video.
- QR code for https://studshelve.vercel.app: `public/qr-studshelve.png` (1024 px) and `.svg`, brand ink on white.

**How to check:** follow `docs/DEMO.md` on a phone from https://studshelve.vercel.app. QR: scan `public/qr-studshelve.png`.

**Verified by the agent:**
- Lighthouse 12 (mobile, production build, Edge headless) on `/`, `/week`, `/subjects`, `/settings`: accessibility **100**, best practices **100**, performance 83–89. (Lighthouse 12 has no PWA category any more; installability was checked in stage 6.)
- Screens at 360 px with long Cyrillic/Lithuanian titles and subjects: no overflow, 2-line titles, Overdue pill fits; 404 now white with "Go to Today".
- The three demo phrases through `parsePhrase` (today 2026-12-15): all dates correct, 3.6–8.6 s.
- QR decoded back to `https://studshelve.vercel.app` (jsQR).
- Vercel already serves stage 7 (Get Plus visible). `lint`, `build`, `check:grouping` 15/15. Test data deleted (DB empty).

**Not verified (needs Vlad):** stage 8 item 1 — the scenario on a real iPhone, Android and desktop (voice, install, Home Screen icon). Lighthouse was run with an empty task list (new anonymous user).

**Decisions:** Lighthouse and the QR generator were installed in `E:\dev-cache\lh` (outside the repo), not added as dependencies.

**Open issues / next steps:**
- Vlad: run `docs/DEMO.md` end to end on iPhone + Android (done-criterion of stage 8).
- Parse latency 3.6–10 s with `gemini-3.8-flash` — try Flash-Lite if it feels slow on stage.
- Repo is public — make it private if needed. Next 16.5.2 security bump when it's on npm.
