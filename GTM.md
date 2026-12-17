# Go-To-Market Plan — TokenWise AI

## Exact Target User

**Head of Engineering, Founding Engineer, or CTO at a Seed-to-Series-B B2B SaaS company (10–60 employees)** spending **$2,000–$25,000/month** on OpenAI or Anthropic APIs. They have 2–5 AI features in production (a support copilot, document extraction, or internal classification jobs), no dedicated ML infrastructure team, and no time to benchmark 15 models every quarter.

## The Moment They Need TokenWise AI

The trigger is **the monthly finance/AWS/OpenAI invoice spike**—usually right after a feature scales from beta to all customers, or during a runway review when the founder asks, *"Why did our OpenAI bill jump from $1,800 to $5,400 this month?"* They search Google or Hacker News for *"reduce OpenAI API cost"*, *"GPT-4o vs mini cost calculator"*, or *"LLM prompt caching savings"*.

## Where They Spend Time Online

- **Communities**: Hacker News (`Show HN`), `r/LocalLLaMA`, `r/SaaS`, and indie/founder Slack & Discord groups (Latent Space Discord, LangChain/LlamaIndex Discords).
- **Newsletters**: *TLDR AI*, *Latent Space*, *Ben's Bites*, and *The Pragmatic Engineer*.
- **X (Twitter)**: Engineering leads and AI infra builders following model release threads and cost-optimization breakdowns.

## Getting the First 100 Users in 30 Days ($0 Paid Budget)

1. **Days 1–7 — Direct Outreach & Benchmark Teardown (Target: 25 users)**: Publish a data-backed teardown post (*"We priced 6 LLM workloads across 19 models—here is where prompt caching and batching beat model downgrades"*) on Dev.to/Hashnode and share it directly with 30 engineering leads in founder Slack/Discord communities, offering a 2-minute custom report link.
2. **Days 8–15 — Show HN & Reddit Launch (Target: 45 users)**: Post *"Show HN: TokenWise AI – Deterministic LLM cost & lever calculator (no login)"* with a transparent breakdown of the sequential math and `MODEL_TIERS.md` methodology. Engineers upvote tools that show their math and don't gate results behind an email wall.
3. **Days 16–30 — Newsletter & Share Loop (Target: 30 users)**: Pitch *TLDR AI* and *Ben's Bites* with a single-sentence hook and a live shareable `/report/[id]` example. Every user who generates a report gets a clean OG-image link they can drop directly into their team's `#eng-infra` Slack channel to justify a refactor.

## One Distribution Channel Only Meterline Could Use

**Outbound "Invoice Audit" via Meterline's Existing Routing Gateway Waitlist & Sales Pipeline**: Meterline already talks to teams inquiring about committed-use API capacity. Sales engineers can send prospects a pre-filled TokenWise AI report URL before the discovery call—turning cold outbound into an instant, personalized savings audit that naturally introduces Meterline's 20% committed capacity discount.

## What Good Week-1 Numbers Look Like

- **150+ unique visitors** from Show HN / Discord / X
- **45+ completed calculations** (≥30% visitor-to-calculator completion)
- **12+ saved/shared reports** (≥25% report-to-save conversion)
- **3+ qualified consultation requests** (teams with >$1,000/mo in identified savings)
