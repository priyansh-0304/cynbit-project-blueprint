# Cynbit Project Blueprint — Prototype

**Full Stack Developer Intern assessment · Priyansh Arora · Deadline: Wed, Dec 9, 2026, 10:40 AM**

**Live demo:** https://cynbit-project-blueprint-green.vercel.app

A working prototype that improves [cynbit.in](https://cynbit.in)'s biggest conversion leak: every
“Inquire” button on the Services page drops visitors on the same generic contact form
(name, email, optional company, blank message). This app replaces that dead end with a
4-step guided scoping flow that instantly returns a **project blueprint** — recommended
approach, complexity score, timeline range, phased plan and a discovery-call agenda —
and stores the qualified lead behind a small JSON API.

> Independent assessment prototype. Not affiliated with or endorsed by Cynbit Technologies.

## Try the demo flow (2 minutes)

1. Open `/` — read the *Before → After* on the current contact form.
2. Click a service card (simulates a Services-page “Inquire” click) or go to `/blueprint`.
   Try the prefill directly: `/blueprint?service=ai-automation`
3. Complete the 4 steps (service/goal → size/budget/timeline → details/contact → review).
4. Submit → you land on `/success/CYB-XXXXXX` with your instant blueprint.
5. Open `/admin` — your submission is in the qualified leads inbox, already scored.
6. Watch validation: submit the empty form (per-step errors), or call the API with bad
   data (`422` with field issues) — see *API* below.

Sample valid submission (from local verification, reference `CYB-299F05` — note: demo-store
references are ephemeral and may not resolve after a redeploy/cold start):
AI automation, 11–50 staff, ₹2L–5L, standard timeline → **Growth tier, complexity 63/100, 8–13 weeks**.

## Run locally

Requires Node.js 20.9+ (Next.js 16).

```bash
npm install
npm run db:generate   # generate Prisma client (required before first build on a fresh clone)
npm run dev        # http://localhost:3000
```

No database needed for the demo: without `DATABASE_URL`, leads persist to `data/leads.json`
locally (in-memory on serverless). Set a Postgres `DATABASE_URL` (e.g. Neon) and the same
code stores via Prisma — see `.env.example` and `REPORT.md`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Next.js 16, Turbopack) |
| `npm run build` | Production build (Cache Components / PPR) |
| `npm run start` | Production server |
| `npm run lint` | ESLint (zero findings) |
| `npm test` | Vitest unit tests for the blueprint engine (5 tests) |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Prisma migrate (needs `DATABASE_URL`) |

## API

```
POST /api/blueprint            { service, goal, companySize, budget, timeline,
                                 details, name, email, company?, industry?, website?(honeypot) }
→ 201 { reference, ..., blueprint }        422 { error, issues } on invalid input

GET  /api/blueprint/[ref]      → stored lead + blueprint, or 404
GET  /api/blueprint            → { leads, storage }  (header x-admin-key if ADMIN_KEY set)
```

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Zod 4 (shared
client/server validation) · Prisma 7 + `@prisma/adapter-pg` (Postgres path) · Vitest.
See **REPORT.md** for the full technical report: problem audit, architecture, scoring
rules, verification evidence, limitations and future work.

## Project structure

```
src/
  app/
    page.tsx                 landing: before/after, service prefill cards, lifecycle
    blueprint/page.tsx       wizard route — ?service= prefill (Suspense, Next 16)
    success/[ref]/page.tsx   shareable blueprint result
    admin/page.tsx           qualified leads inbox
    api/blueprint/route.ts           POST + GET (list)
    api/blueprint/[ref]/route.ts     GET one
  components/
    BlueprintWizard.tsx      4-step accessible wizard
    BlueprintResult.tsx      blueprint display + copy-summary
  lib/
    schema.ts                enums, labels, Zod schemas (shared)
    engine.ts                deterministic blueprint engine (pure, unit-tested)
    engine.test.ts
    store.ts                 Postgres/Prisma store + demo-file fallback
prisma/schema.prisma         Lead model (production schema)
REPORT.md                    technical report for assessors
```
