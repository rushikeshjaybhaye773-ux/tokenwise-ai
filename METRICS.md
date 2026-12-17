# Product Metrics — TokenWise AI

## North Star Metric

**Qualified Savings Reports Saved per Week** (reports with `>= $1,000/month` in identified savings where the user saves/shares the report or requests a Meterline call).

**Why:** TokenWise AI is a periodic decision tool, not a daily habit app—teams audit their LLM spend a few times a year when bills spike or new models launch. Measuring Daily Active Users (DAU) would reward vanity clicks instead of real value. Qualified Savings Reports capture both genuine user utility (they found meaningful savings worth saving/sharing) and Meterline pipeline creation.

## Three Input Metrics That Drive It

1. **Calculator Completion Rate** (`% of /calculator visitors who view /results`): Measures whether the manual form and plain-English AI intake remove enough friction for engineers to finish entering their workloads.
2. **Report Save & Share Rate** (`% of /results views that generate a /report/[id] link`): Measures whether engineers trust the deterministic math and trade-offs enough to share the output with their team or CTO.
3. **High-Savings Qualification Rate** (`% of saved reports with >$1,000/mo potential savings`): Measures whether our GTM channels are attracting production teams with real API spend rather than hobbyists.

## What We Would Instrument First

1. **Funnel events** (`calculator_started`, `ai_intake_used`, `ai_intake_failed`, `results_viewed`, `report_saved`, `consultation_requested`)—zero PII, just workload counts and savings tiers.
2. **AI Intake Fallback Rate**: Percentage of `/api/intake` calls that fail schema validation, time out, or hit the `$5/day` cap.

## What Number Would Make Us Change Direction

- If **Calculator Completion Rate drops below 25%** after 200 visitors, the token/volume inputs are still too tedious—we should prioritize CSV usage-export import (OpenAI/Anthropic billing CSVs) over manual entry.
- If **Report Save Rate is below 10%** despite high completion, users don't trust the model recommendations—we should add live side-by-side prompt spot-checks so engineers can verify quality before believing the savings.
