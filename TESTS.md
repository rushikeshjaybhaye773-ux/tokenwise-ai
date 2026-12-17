# Automated Tests

TokenWise AI uses **Vitest** (`npm test`) with **16 automated tests** across three test suites. All external services (Redis, Gemini) are mocked in tests.

## How to Run

```bash
npm test
```

## Test Inventory

### 1. `tests/cost-engine.test.ts` (10 tests)
1. **Basic token pricing**: Verifies the baseline formula `Requests * ((In * P_in) + (Out * P_out)) / 1,000,000`.
2. **Multiple workloads**: Verifies portfolio aggregation across multiple workload lines and annualization (`monthly * 12`).
3. **Model quality eligibility**: Verifies `must-stay-frontier` never downgrades below Tier 3 and disables routing.
4. **Prompt caching**: Verifies provider-specific cache read/write pricing and enforcement of `cacheMinTokens`.
5. **Batch pricing**: Verifies 50% Batch API discount applies only when the active model supports Batch API (and 0% for Groq).
6. **Intelligent routing**: Verifies easy-request split routing on real-time non-batch traffic.
7. **Committed capacity discount**: Verifies Meterline's flat 20% discount on remaining spend.
8. **Prevention of double-counted savings**: Verifies caching is computed on the recommended model (not the replaced model), optimized cost is `>= 0`, and savings never exceed current spend.
9. **Savings reconciliation**: Verifies `sum(individual levers) === monthlySavings === currentMonthlyCost - optimizedMonthlyCost`.
10. **Invalid & zero input handling**: Verifies invalid requests, out-of-range percentages, and unsupported models throw validation errors.

### 2. `tests/ai-intake.test.ts` (5 tests)
1. **Valid structured workload response**: Verifies `parseGeminiIntakeResponse` accepts valid JSON and preserves `inferredFields`.
2. **Malformed JSON**: Verifies non-JSON output throws a clear error.
3. **Unsupported model / schema violation**: Verifies hallucinated model IDs fail Zod `.refine()` validation.
4. **Fail-closed spend-cap storage**: Verifies `reserveDailySpend` and `checkRateLimit` fail closed (`allowed: false`) when Redis is unavailable.
5. **Atomic $5/day spend cap**: Verifies reservation is blocked (`CAP_REACHED`) when daily spend would exceed `$5.00` and allowed when under cap.

### 3. `tests/public-report-privacy.test.ts` (1 test)
1. **PII stripping**: Verifies `sanitizePublicReport` strips `email`, `company_name`, `role`, and `monthly_spend_band` from public report payloads.
