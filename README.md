# StudShelve

Voice-first deadline planner for university students (PWA). Say one sentence about what's due — StudShelve splits it into tasks and shows what's due today.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run check:supabase       # OK = anonymous sign-in works
npm run check:gemini         # OK = Gemini key works
npm run dev                  # http://localhost:3000
```

## Docs

- `CLAUDE.md` — project context and rules (for people and agents)
- `docs/AGENT_LOG.md` — current status and hand-off notes
- `docs/PRODUCT.md` — MVP spec
- `docs/PLAN.md` — stages 0–8
- `public/brand/BRAND.md` — brand guide
