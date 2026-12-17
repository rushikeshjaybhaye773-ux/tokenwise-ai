# TokenWise AI — LLM Cost Optimizer

TokenWise AI is a free web application built for **Meterline** (fictional company) that helps developers, engineering leads, and startup founders analyze their LLM API expenses across six provider ecosystems and calculate realistic monthly and annual savings without sacrificing required quality. Optional plain-English AI intake uses Google Gemini only to pre-fill workload fields for human review, while all cost calculations and model recommendations run in 100% deterministic TypeScript.

## Live Deployment & Demo

- **Deployed URL:** *(Pending Vercel deployment — configure environment variables below before deploying)*
- **Demo Video:** *(Pending recording after deployment)*
- **Screenshots:** *(Capture 3+ screenshots from the live deployed URL after deploying)*

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials (never commit `.env.local`):

```bash
cp .env.example .env.local
```

Required variables:
- `GEMINI_API_KEY` — Server-side Google Gemini API key for `/api/intake`
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Server-side Supabase service role key
- `RESEND_API_KEY` — Resend API key for transactional report emails
- `RESEND_FROM_EMAIL` — Verified sender address for Resend
- `UPSTASH_REDIS_REST_URL` — Upstash Redis REST URL for rate limiting & $5/day spend cap
- `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis REST token
- `NEXT_PUBLIC_APP_URL` — Base URL (e.g., `http://localhost:3000` locally or your Vercel URL)

### 3. Run Database Migrations

Execute `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor to create `public_reports`, `leads`, and `price_drop_subscriptions`.

### 4. Run Locally & Verify

```bash
npm run dev       # Start local dev server at http://localhost:3000
npm run lint      # Run ESLint
npm run type-check # Run TypeScript strict check
npm test          # Run Vitest suite (16 tests)
npm run build     # Production build
```

### 5. Deploy to Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel and add all environment variables from `.env.example`.
3. Deploy and verify `/`, `/calculator`, `/results`, and `/report/[id]`.

## Decisions (5 Engineering Trade-offs)

1. **Deterministic TypeScript Cost Engine vs. LLM-Generated Recommendations**: Keeping all pricing math and quality-tier filtering in pure TypeScript (`src/lib/cost-engine/calculator.ts`) guarantees reproducible numbers, zero hallucinated prices, and fast sub-millisecond unit testing, at the cost of maintaining `PRICING_CATALOG` manually.
2. **Sequential Non-Overlapping Levers vs. Independent Percentage Discounts**: Applying Model Downgrade -> Prompt Caching -> Batch Processing -> Routing -> 20% Committed Capacity sequentially on remaining spend prevents unrealistic double-counting (such as claiming caching savings on an expensive model you just recommended replacing).
3. **Fail-Closed Upstash Redis Spend Cap vs. In-Memory Counters**: Using an atomic Lua script in Upstash Redis (`reserveDailySpend`) ensures the `$5/day` Gemini budget holds across serverless cold starts and concurrent requests. Failing closed when Redis is unavailable protects the API key, while manual form entry keeps the core app 100% functional.
4. **Native `fetch` for Gemini vs. Official SDK**: Calling the Gemini REST endpoint directly with `AbortSignal.timeout(10_000)` keeps the bundle small and makes timeouts and mockable Zod parsing explicit, rather than pulling in a larger SDK for a single endpoint.
5. **Separate `public_reports` and `leads` Tables vs. Single Table with Column Filtering**: Storing sanitized snapshots in `public_reports` and PII in `leads` enforces privacy at the schema level so public report URLs and Open Graph generators never touch email addresses or company names.
