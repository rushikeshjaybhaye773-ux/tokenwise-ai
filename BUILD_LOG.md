# Build Log — TokenWise AI

## Day 1 — 2026-12-16

**Hours worked:** [Update with your actual hours worked]

**Shipped today:** Built the complete TokenWise AI MVP end-to-end:
- **Frontend & UI**: Landing page (`/`), multi-line Workload Calculator (`/calculator`) with LocalStorage persistence & Zod validation, Results Dashboard (`/results`) with Recharts comparison & lever charts, Public Shareable Report (`/report/[id]`) with dynamic Open Graph PNG generation, and Privacy page (`/privacy`).
- **Deterministic Cost Engine**: Verified pricing catalog (`PRICING_CATALOG`) across 6 provider ecosystems, task-specific quality tiers (`TASK_MODEL_TIERS`), and sequential non-overlapping optimization levers (Downgrade -> Prompt Caching -> Batch -> Routing -> 20% Committed Capacity).
- **AI Intake & Security**: Server-side Gemini 2.5 Flash intake (`/api/intake`) with strict Zod validation, `inferredFields` tracking, manual fallback, per-IP rate limiting, and fail-closed atomic `$5/day` spend reservation in Upstash Redis.
- **Persistence & Email**: Supabase PostgreSQL migration (`001_initial_schema.sql`), `/api/reports`, `/api/leads`, `/api/subscriptions`, PII sanitization (`sanitizePublicReport`), and Resend transactional email delivery.
- **Tests, CI & Docs**: 16 Vitest tests passing, GitHub Actions CI (`.github/workflows/ci.yml`), and all required engineering & entrepreneurial Markdown docs (`ARCHITECTURE.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `TESTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `LANDING_COPY.md`, `RETRO.md`, `README.md`, and `CUSTOMER_CONVERSATIONS.md` interview guide).

**Learned:** Using `useSyncExternalStore` resolved React 19 ESLint hydration/effect warnings cleanly, and testing `cacheMinTokens` caught a real interaction where downgrading to `gemini-2.5-pro` raised the cache threshold to 2,048 tokens.

**Stuck on:** Need to add real `.env` keys (Gemini, Supabase, Resend, Upstash) to deploy to Vercel, capture 3 live screenshots + demo video, and conduct 3 real customer interviews for `CUSTOMER_CONVERSATIONS.md`.

**Tomorrow:** Configure `.env` and Supabase, deploy to Vercel, run mobile Lighthouse audits, record demo video & screenshots, and complete the 3 real customer interviews.
