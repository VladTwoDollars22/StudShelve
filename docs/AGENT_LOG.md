# Agent log — StudShelve

Shared hand-off notes for every agent working on this repo. **Read this first, append your entry at the end when you finish, and keep the status table current.** Format: see `CLAUDE.md` → "Hand-off entry format".

## Status

| Stage | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Connections & scaffold | 🟡 Code done, waiting for Vlad's keys | Needs `.env.local` filled + anonymous sign-ins on |
| 1 | Design system & app shell | ⬜ Not started | |
| 2 | Database & anonymous auth | ⬜ Not started | |
| 3 | Gemini parsing `/api/parse` | ⬜ Not started | |
| 4 | Voice recording & review sheet | ⬜ Not started | |
| 5 | Today / This week / Subjects | ⬜ Not started | |
| 6 | PWA install | ⬜ Not started | |
| 7 | Metrics & "Get Plus" | ⬜ Not started | |
| 8 | Polish & demo | ⬜ Not started | |

## Open issues (global)

- [ ] **Next.js 16.5.2** (December security release) was announced but not yet on npm on 2026-12-15 — project pinned to `16.5.1`. Bump `next` and `eslint-config-next` to the latest 16.x when available: `npm i next@latest eslint-config-next@latest`.
- [ ] GitHub repo `VladTwoDollars22/StudShelve` is **public**; `PLAN.md` asked for private. Vlad decides (only the owner can change it).
- [ ] Vercel is set up by Vlad himself (not by agents). The mic needs HTTPS → needed by stage 4 for phone testing.
- [ ] Supabase: agents have no Management API token. Anonymous sign-ins and SQL migrations (stage 2) are applied by Vlad in the dashboard unless he provides a token in `.env.local`.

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
