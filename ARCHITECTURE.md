# Architecture — TokenWise AI

## System Diagram

```mermaid
flowchart TD
    U[Visitor Browser] -->|Manual Form or LocalStorage| CALC[/calculator/]
    U -->|Plain-English Description| INTAKE[POST /api/intake]
    INTAKE -->|Rate Limit + Atomic $5/day Cap| REDIS[(Upstash Redis)]
    INTAKE -->|Structured JSON + 10s Timeout| GEMINI[Google Gemini 2.5 Flash]
    GEMINI -->|Zod Schema Validation| INTAKE
    INTAKE -->|Extracted Fields + inferredFields| CALC
    CALC -->|Deterministic TypeScript Engine| RES[/results Dashboard/]
    RES -->|Save Lead + Public Report| LEADS[POST /api/leads]
    LEADS -->|PII| SUPA_P[(Supabase: leads)]
    LEADS -->|Sanitized Report| SUPA_R[(Supabase: public_reports)]
    LEADS -->|Report Link Email| RESEND[Resend]
    RES -->|Price-Drop Alert| SUBS[POST /api/subscriptions]
    SUBS --> SUPA_S[(Supabase: price_drop_subscriptions)]
    U -->|Share URL| PUB[/report/id + opengraph-image/]
    PUB -->|Read Sanitized JSON| SUPA_R
```

## Data Flow: Plain-English Input to Final Report

1. **Intake**: The user enters workload lines manually or types a plain-English summary. Optional AI intake sends `POST /api/intake` (max 4 KB body, max 1,500 chars).
2. **Spend & Rate Guard**: Upstash Redis checks per-IP rate limits and atomically reserves worst-case request cost against the `$5.00/day` cap via a Lua script (failing closed if Redis is unavailable).
3. **Structured Extraction**: Gemini 2.5 Flash returns JSON validated by Zod (`aiIntakeOutputSchema`), marking `inferredFields`. After the call, actual token usage is reconciled in Redis.
4. **Human Review & Local Persistence**: Extracted fields populate the calculator form (`LocalStorage`) so the user reviews and edits them before any calculation runs.
5. **Deterministic Cost Engine**: `optimizePortfolio` runs purely in TypeScript—applying Model Downgrade, Prompt Caching, Batch Processing, Intelligent Routing, and Meterline's 20% Committed Capacity sequentially so savings never double-count.
6. **Lead Capture & Public Report**: After viewing results, the user can submit `POST /api/leads`. Private PII (`email`, `company_name`, `role`) is stored in `leads`, while sanitized report data is stored in `public_reports` and served at `/report/[id]` with a dynamic Open Graph PNG.

## Stack Justification

- **Next.js (App Router) + TypeScript**: Single codebase for SSR public reports, dynamic `ImageResponse` OG tags, API route handlers, and strict type sharing between client validation and server cost math.
- **Tailwind CSS + Recharts**: Lightweight, responsive UI without heavy prebuilt dashboard templates.
- **Supabase PostgreSQL**: Managed Postgres with clean table separation between public reports and private leads.
- **Upstash Redis**: Serverless HTTP-based atomic counters and Lua scripts ideal for Vercel Edge/Serverless functions.

## Bounding LLM Cost & Latency

- **Latency**: 10-second `AbortSignal.timeout`, single attempt (no unbounded retries), `gemini-2.5-flash` with `maxOutputTokens: 1200`.
- **Cost**: Per-IP rate limit (`10 req / 10 min`), 1,500-char input cap, atomic Lua reservation of worst-case cost before calling Gemini, reconciliation afterward, and automatic fail-closed fallback to manual entry when the `$5/day` cap is hit.

## Scaling to 10,000 Reports per Day

At 10,000 reports/day (~7 reports/min average, ~50–100/min peak):
1. **Compute**: The deterministic cost engine runs in <1 ms; Vercel serverless functions scale horizontally with zero DB bottleneck for `/results`.
2. **Database**: Add a Read Replica or cache `public_reports` at the CDN edge (`Cache-Control: public, s-maxage=86400, stale-while-revalidate`) since saved reports are immutable snapshots.
3. **OG Images**: Cache `/report/[id]/opengraph-image` at the CDN edge so social crawlers don't re-render PNGs on every share.
4. **AI Intake**: Keep `$5/day` cap or raise intentionally with abuse detection (e.g., Turnstile) if organic traffic grows.
