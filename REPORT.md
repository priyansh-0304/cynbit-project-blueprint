# Technical Report — Improving Cynbit's Website

**Candidate:** Priyansh Arora · **Role:** Full Stack Developer Intern · **Site audited:** https://cynbit.in (8 Dec 2026)
**Deliverables:** this repository · live deployment (URL in §9) · this report

---

## 1. Problem statement

### 1.1 Site audit (user + developer perspective)

cynbit.in is a rich, content-heavy marketing site: AI automation, custom software, cloud and
technical SEO services; a SaaS suite; case studies with quantified claims (98% retention, 3× ROI,
99.9% uptime); and BitElevate, a detailed 60-day internship funnel. The content does its job.
The **conversion path does not**:

| # | Finding | Evidence on cynbit.in | Impact |
|---|---|---|---|
| 1 | **Context-free lead form** | `/contact` “The Blueprint” form collects only Full Name, Email, optional Company/Industry, and a free-text Message | Sales must re-ask every qualifying question on the discovery call; visitors who only want a rough sense of scope/timeline get nothing back |
| 2 | **“Inquire” clicks lose intent** | Every service card on `/services` (“Autonomous agents”, “AI Voice Agents”, “Full-stack dev”, “Technical SEO”…) has an Inquire CTA pointing at the same generic form | The highest-intent click on the site — “I want *this* service” — is discarded |
| 3 | **No instant value** | A company selling “AI-first thinking” and “ROI engineering” offers no estimator, scoping aid or confirmation experience | Trust gap: quantified claims on the homepage, zero quantification for the visitor's own project |
| 4 | **Unqualified pipeline** | No budget/timeline/company-size capture anywhere in the funnel | Unprioritised inbox; slow first response despite the site's “24 H Response Sync” promise |
| 5 | **Accessibility/semantics debt** (developer view) | Icon ligature names (`expand_more`, `arrow_forward`, `history_edu`, `terminal`) render as page text — they will be read aloud / indexed if the icon font fails | Screen-reader and SEO risk; duplicated testimonial/logo loops also bloat DOM weight |

Secondary observations (documented, out of prototype scope): `/careers` lists 20 roles flat with
no search/filter; navigation duplicates the same links in header, mobile bar and footer.

### 1.2 Chosen improvement

**Replace the generic contact step with a guided Project Blueprint Builder:** a 4-step scoping
wizard that (a) inherits the service the visitor clicked, (b) qualifies budget/timeline/size,
(c) instantly generates an honest blueprint — tier, complexity score, timeline range, recommended
stack, a phased plan built on Cynbit's own 6-phase lifecycle, and a discovery-call agenda —
and (d) stores the qualified lead via an API for the sales inbox.

This is one focused improvement (form → guided scoping), demonstrable end-to-end in under a
minute, and it exercises the full stack: UI state + client validation, Route Handlers,
server-side validation, a pure scoring engine, persistence, and two follow-on views
(shareable result, admin inbox).

## 2. What was built

| Route | Purpose |
|---|---|
| `/` | Landing: before/after audit, service cards that deep-link with prefill, lifecycle, architecture summary |
| `/blueprint?service=ai-automation` | 4-step wizard · per-step validation · honeypot anti-spam |
| `/success/CYB-XXXXXX` | Shareable blueprint result (fetches the stored record) |
| `/admin` | Qualified leads inbox (scored, tiered, sorted newest-first) |
| `POST /api/blueprint` | Validate → score → persist → return reference + blueprint |
| `GET /api/blueprint/[ref]` | Fetch one stored blueprint |
| `GET /api/blueprint` | List leads (optional `x-admin-key` guard via `ADMIN_KEY`) |

## 3. Technical stack choices

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 App Router + TypeScript** | Matches the stack Cynbit itself advertises (React/Next.js/TypeScript); SSR/PPR for the landing page, Route Handlers for the API — one deployable unit |
| Styling | **Tailwind CSS 4** | Fast, utility-first, no design-system lock-in for a prototype |
| Validation | **Zod 4**, one schema module shared by wizard and API | Single source of truth; identical rules client + server; per-step `pick()` schemas reuse the same definitions |
| Business logic | **Pure deterministic engine** (`src/lib/engine.ts`) | No external AI API/key required; fully unit-testable; explainable to a client (“complexity 63/100 because…”) — see §4.2 |
| Persistence | **Prisma 7 + Postgres** (`@prisma/adapter-pg`) with a demo fallback store | Production-correct schema (`prisma/schema.prisma`, `Lead` model); when `DATABASE_URL` is unset the identical store API falls back to a JSON file locally / in-memory on serverless, so the live demo can never 500 over missing DB provisioning. Trade-off documented in §7 |
| Tests | **Vitest** | Fast node-environment unit tests for the engine |
| Hosting target | **Vercel** | Free-tier Next.js deploy; build command `npx prisma generate && npm run build` (Prisma 7 client has no auto-generate postinstall, so a fresh clone must generate before type-checking); env-var based config (`DATABASE_URL`, `ADMIN_KEY`), none required for the demo |

Alternatives considered: a careers filter explorer (easier, lower business impact), an ROI
calculator (mostly front-end), and an LLM-generated blueprint (needs API keys, non-deterministic,
untestable in the time available). The deterministic engine was chosen deliberately: the
assessment deadline is <24 h and an explainable rule set beats a black box for sales handover.

### Next.js 16 specifics applied

This codebase targets Next.js 16 with Cache Components enabled. Concretely: dynamic-route
`params` and `searchParams` are Promises and are awaited inside `<Suspense>` boundaries
(`/blueprint`, `/success/[ref]`) so the static shell prerenders; Route Handlers use the
`RouteContext<"/api/blueprint/[ref]">` helper; the admin page avoids set-state-in-effect by
fetching in an async IIFE with cancellation.

## 4. Implementation

### 4.1 Wizard flow

1. **Project** — service radio-cards (prefilled from `?service=`) + outcome select.
2. **Company & constraints** — company size, indicative INR budget, timeline (pill radio groups).
3. **Details & contact** — project description (≥20 chars, live counter), name/email required,
   company/industry optional, hidden honeypot field.
4. **Review** — summary grid → submit.

Per-step Zod validation blocks progress with inline errors; step changes move focus to the
heading (`aria-live` region + `tabIndex=-1`); no icon-font ligatures anywhere — real labels
and inline SVG/text symbols only (directly addressing audit finding #5); skip-to-content
link and visible `:focus-visible` rings are included.

### 4.2 Blueprint engine (`generateBlueprint`, pure function)

- **Complexity (1–100)** = service base (AI 35 · Software 30 · Cloud 28 · SEO 20)
  + company size (0/8/16/24) + budget (0/8/16/24) + timeline urgency (12/4/0)
  + detail richness (0–10), clamped to 1–100.
- **Tier:** <40 Starter · 40–69 Growth · ≥70 Enterprise. **Priority:** High if ≥70 or
  (urgent + top budget), Medium ≥40, else Standard.
- **Timeline:** service baseline weeks ± size/budget adjustments × timeline factor
  (urgent 0.7×, standard 1×, flexible 1.2×), reported as a range (0.8×–1.25×).
- **Phases:** the midpoint is distributed over Cynbit's six lifecycle phases with
  implementation-heavy weights (12/16/28/24/10/10%), each phase ≥1 week, with per-service
  stacks (e.g. AI: LLM orchestration, vector search, human-in-the-loop) and per-service
  discovery agendas.

### 4.3 API + persistence

`POST /api/blueprint` parses JSON (400 on malformed), validates with the shared Zod schema
(422 with field issues on failure), silently accepts honeypot submissions, then runs the
engine and persists. References are `CYB-` + 6 hex chars from `crypto.randomUUID()`.

`LeadStore` (`src/lib/store.ts`) tries Prisma/Postgres first when `DATABASE_URL` starts with
`postgres`, and falls back — logging the error — to the file/in-memory store. Both paths
expose the same `createLead / getLead / listLeads` API, so wiring a Neon/Supabase Postgres
URL in production needs zero code changes (plus `prisma migrate deploy`).

## 5. Results & verification (evidence)

All checks run against a production build (`npm run build`) served locally, then re-verified
against the live Vercel deployment (pages HTTP 200; live `POST` returned 201 and the stored
blueprint was retrievable). Local example references below (e.g. `CYB-299F05`) come from the
demo fallback store and are ephemeral — they may not resolve after a redeploy/cold start:

| Check | Result |
|---|---|
| Unit tests (`npm test`, Vitest) | **5/5 passed** — completeness, determinism, scoring order (enterprise AI > starter SEO), urgent < flexible timeline, 1–100 clamp |
| Lint (`npm run lint`) | **Clean** (0 errors/warnings) |
| Production build | **Passes** — routes: `/` ○, `/admin` ○, `/blueprint` ◐, `/success/[ref]` ◐, `/api/blueprint` ƒ, `/api/blueprint/[ref]` ƒ |
| Invalid submission | `422` with per-field issues (`details`, `name`, `email`) |
| Valid submission (local) | `201`, reference `CYB-299F05` → Growth tier, complexity **63/100**, **8–13 weeks**, AI stack + 6 phases |
| Retrieval (local) | `GET /api/blueprint/CYB-299F05` returns the stored record; `GET /api/blueprint` lists it (`storage: demo-file`) |
| Pages | `/`, `/blueprint?service=ai-automation`, `/success/[ref]`, `/admin` all HTTP 200 |
| Live deployment (Vercel) | Same checks pass on the public URL — pages 200, live `POST` 201 with retrieval on `/success/[ref]` |

Example request:

```bash
curl -X POST $URL/api/blueprint -H 'Content-Type: application/json' -d '{
  "service":"ai-automation","goal":"automate","companySize":"11-50",
  "budget":"2L-5L","timeline":"standard",
  "details":"We need an AI agent to handle order tracking and refunds on WhatsApp…",
  "name":"Priyansh Arora","email":"priyansh@example.com","company":"Demo Retail"}'
# → 201 { "reference":"CYB-XXXXXX", "blueprint": { "tier":"Growth", "complexityScore":63, … } }
```

**Business result vs the current form:** the same visitor intent now produces, in one
session: a qualified lead (service, budget, timeline, size), an instant client-facing
blueprint with a reference ID, and a prioritised inbox entry — instead of an anonymous
message that sales must re-qualify from scratch.

## 6. Accessibility notes

Semantic landmarks + skip link; labelled controls and `fieldset/legend` radio groups;
inline errors tied to fields; focus management on step change; complexity conveyed as text
*and* bar (never colour alone); Cynbit brand palette sampled from cynbit.in's own CSS
variables — deep teal (`#006067`) on light surfaces (`#f7fafa`), ink text (`#181c1d`);
no icon-font ligatures anywhere in the UI.

## 7. Limitations & honest trade-offs

- **Persistence on the free demo deploy** uses the fallback store (file locally, memory on
  serverless) unless `DATABASE_URL` is provisioned — by design, so the demo never breaks;
  the Postgres/Prisma path is implemented and schema-complete.
- **No email delivery** — production would email the blueprint + reference to the lead and
  notify sales (e.g. Resend + webhook/CRM sync); the copy-summary button demonstrates the payload.
- **Estimates are scoping heuristics**, clearly labelled as such; final pricing follows discovery.
- **Admin auth is a shared demo key** (`ADMIN_KEY`), not full auth — appropriate for a prototype,
  would become NextAuth/Clerk in production.
- No e2e suite yet — engine + API smoke-tested; Playwright would be the next addition.

## 8. Future work (if integrated into cynbit.in)

CRM/email automation on submit · calendar booking from the result page · step-completion
analytics to measure drop-off vs the current form · A/B test against the legacy form ·
apply the same wizard pattern to BitElevate enrolment and Careers applications ·
Neon Postgres + Prisma migrations in CI · Lighthouse budget in CI.

## 9. Submission links

- **GitHub repository:** https://github.com/priyansh-0304/cynbit-project-blueprint
- **Live deployment:** https://cynbit-project-blueprint-green.vercel.app
- **Run it:** `npm install && npm run db:generate && npm run dev` (Node 20.9+) — no env vars required for the demo.
- **Deploy (Vercel):** Framework preset Next.js · Install `npm install` · Build `npx prisma generate && npm run build` · Output directory default (do not override).

## Appendix — file map

```
src/lib/schema.ts        enums, labels, shared Zod schemas + per-step picks
src/lib/engine.ts        deterministic scoring/blueprint logic (pure)
src/lib/engine.test.ts   5 Vitest cases
src/lib/store.ts         Prisma/Postgres store + demo-file fallback
src/components/BlueprintWizard.tsx    accessible 4-step wizard
src/components/BlueprintResult.tsx    shareable result view
src/app/api/blueprint/*               POST/GET handlers
src/app/{page,blueprint,success,admin}  routes
prisma/schema.prisma + prisma.config.ts   production data model (Prisma 7)
.env.example             DATABASE_URL / ADMIN_KEY documentation
```
