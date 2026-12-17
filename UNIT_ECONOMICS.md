# Unit Economics — TokenWise AI (for Meterline)

## What a Converted Customer Is Worth to Meterline

**Assumptions:**
- Target Meterline customer spends **$6,000/month** on LLM APIs before optimization.
- Meterline's routing gateway + committed capacity saves them ~40% overall, leaving **$3,600/month** in routed/committed API spend flowing through Meterline (or **$43,200/year**).
- Meterline earns a **15% gross margin** on committed-use capacity resale and routing fees:
  - Monthly gross profit per customer: `$3,600 * 0.15 = $540/month`
  - Annual gross profit per customer: `$540 * 12 = $6,480/year`
- Assuming a **24-month average customer lifetime** (low churn once integrated into production API routing):
  - **Customer LTV = `$540 * 24 = $12,960` gross profit.**

## Customer Acquisition Cost (CAC) by GTM Channel

TokenWise AI has **near-zero marginal software cost**:
- Deterministic calculations run client-side/serverless for ~$0.0001/report.
- Optional Gemini AI intake is hard-capped at **$5.00/day** (`$150/month` max).
- Hosting (Vercel Hobby/Pro + Supabase + Upstash + Resend free/starter tiers): **~$50/month** at early scale.

Estimated blended CAC across our 30-day $0-paid-budget GTM channels:
1. **Show HN / Community Launches**: ~10 hours of founder/engineer time ($1,000 implied time) yielding ~3 customers -> **~$333 CAC**.
2. **Newsletter Features / Organic Shares**: ~$0 cash cost, ~4 hours time ($400) yielding ~2 customers -> **~$200 CAC**.
3. **Meterline Sales-Assisted Pre-Call Audits**: ~15 min SE time per prospect ($25) with 25% close rate -> **~$100 CAC**.
- **Blended Early CAC: ~$220–$300**, giving an **LTV:CAC ratio of ~43:1** (even with conservative 12-month lifetime, LTV:CAC > 20:1).

## Required Conversion Funnel for Profitability

With fixed monthly tool + AI cap costs of **~$200/month** (`$150` AI cap + `$50` infra):
- **Report -> Saved Lead**: 25%
- **Saved Lead -> Qualified (> $1,000/mo savings) Call Booked**: 15%
- **Call Booked -> Paying Meterline Customer**: 25%
- **End-to-End Report -> Customer**: `0.25 * 0.15 * 0.25 = 0.94%` (~1 customer per 107 reports).
- Even **1 new customer every 2 months** (`$540/mo` recurring gross margin) makes TokenWise AI cash-flow positive against `$200/mo` operating costs.

## What Must Be True to Drive $1M ARR in 18 Months

- Assuming **$43,200 ARR** per average customer (or **$6,480/yr** net margin; in API-resale/SaaS ARR terms, **$43,200 gross ARR** or **$18,000 platform ARR**):
  - At **$43,200 ARR/customer**, Meterline needs **24 net new customers** in 18 months (~1.3 customers/month).
  - At **0.94% report-to-customer conversion**, TokenWise AI must generate **~2,560 completed reports** over 18 months (**~142 reports/month**).
  - If measured on **net platform ARR ($6,480/yr/customer)**, Meterline needs **155 customers** (~8.6/month), requiring **~915 reports/month**—achievable via regular model-release pricing teardowns and the public `/report/[id]` viral share loop.
