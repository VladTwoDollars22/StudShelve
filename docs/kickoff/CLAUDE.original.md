# StudShelve — project context

Voice-first deadline planner for university students (PWA). A student says one sentence about what is due; the app splits it into tasks with subject, kind and date and shows what is due today.

## Read first

- `docs/PRODUCT.md` — the MVP spec: screens, data model, `/api/parse`, Gemini prompt.
- `docs/PLAN.md` — stages 0–8. Work strictly one stage at a time.
- `public/brand/BRAND.md` — colors, fonts, logo files, contrast rules.

## Stack

Next.js 16 (App Router, TypeScript), Tailwind CSS, Supabase (Postgres, anonymous auth, RLS), Google Gemini via `@google/genai` (server only), Vercel, ClickUp for task tracking.

## Rules

- UI copy, code, comments and commits in English. Talk to Vlad in Russian.
- Mobile first: design for 360–430 px wide, touch targets ≥ 44 px.
- Colors only from the CSS variables in `BRAND.md`. Yellow `#FFD23F` and orange `#FF8A00` are never used as text color on white; text on them is `#111111`.
- `GEMINI_API_KEY` is used only in server code. Never import it into a client component.
- Secrets live only in `.env.local` and Vercel. Never commit them, never print their values.
- Audio is never stored. Only the recognized text goes into `tasks.source_text`.
- Every table has RLS on; every query runs as the signed-in (anonymous) user.
- Out of scope for the MVP: payments, push notifications, Moodle/Classroom, groups, native apps.

## Workflow per stage

1. Move the stage's ClickUp task to In progress.
2. Branch `stage-N-<name>`, build, run `npm run build` and `npm run lint`.
3. Commit, push, open a PR to `main`.
4. Move the ClickUp task to Done with a short report.
5. Stop and report to Vlad in Russian: what was done, how to check it, open issues. Wait for his OK.
