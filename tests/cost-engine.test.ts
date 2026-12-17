import { describe, expect, it } from "vitest";
import {
  calculateBaseMonthlyCost,
  optimizePortfolio,
  optimizeWorkload,
} from "@/lib/cost-engine/calculator";
import { getModelPricing } from "@/lib/pricing/catalog";
import type { WorkloadLine } from "@/types/workload";

const baseChatWorkload: WorkloadLine = {
  id: "wl-1",
  name: "Support Chatbot",
  provider: "openai",
  model: "gpt-4o",
  monthlyRequests: 100_000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixPct: 50,
  batchEligiblePct: 0,
};

describe("Deterministic Cost Engine", () => {
  it("1. computes basic token pricing accurately", () => {
    // 100k reqs * ((2000 * $2.50) + (500 * $10.00)) / 1,000,000
    // = 100,000 * (5,000 + 5,000) / 1,000,000 = $1,000.00
    const cost = calculateBaseMonthlyCost(100_000, 2000, 500, 2.5, 10.0);
    expect(cost).toBe(1000);
  });

  it("2. calculates multiple workloads and aggregates portfolio totals", () => {
    const second: WorkloadLine = {
      id: "wl-2",
      name: "Nightly Classification",
      provider: "anthropic",
      model: "claude-sonnet-4",
      monthlyRequests: 200_000,
      avgInputTokens: 1000,
      avgOutputTokens: 100,
      taskType: "classification-extraction",
      qualityRequirement: "cheapest-that-works",
      repeatedPrefixPct: 0,
      batchEligiblePct: 100,
    };

    const portfolio = optimizePortfolio([baseChatWorkload, second]);
    expect(portfolio.workloads).toHaveLength(2);
    expect(portfolio.totalCurrentMonthlySpend).toBe(1900); // $1000 + $900
    expect(portfolio.totalOptimizedMonthlySpend).toBeGreaterThanOrEqual(0);
    expect(portfolio.totalMonthlySavings).toBeGreaterThan(0);
    expect(portfolio.totalAnnualSavings).toBeCloseTo(
      portfolio.totalMonthlySavings * 12,
      2
    );
  });

  it("3. respects model quality eligibility and never downgrades below required tier", () => {
    const frontierOnly: WorkloadLine = {
      ...baseChatWorkload,
      qualityRequirement: "must-stay-frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    };

    const result = optimizeWorkload(frontierOnly);
    expect(result.recommendedQualityTier).toBe(3);
    expect(result.levers.intelligentRouting).toBe(0);
  });

  it("4. calculates prompt caching savings using provider-specific cache pricing and min tokens", () => {
    const frontierCached: WorkloadLine = {
      ...baseChatWorkload,
      provider: "anthropic",
      model: "claude-opus-4",
      avgInputTokens: 4000, // 4000 * 60% = 2400 >= 2048 min
      qualityRequirement: "must-stay-frontier",
      repeatedPrefixPct: 60,
      batchEligiblePct: 0,
    };

    const result = optimizeWorkload(frontierCached);
    expect(result.levers.promptCaching).toBeGreaterThan(0);

    // Below cache minimum (100 tokens * 50% = 50 < 1024)
    const tooShortPrefix: WorkloadLine = {
      ...frontierCached,
      avgInputTokens: 100,
      repeatedPrefixPct: 50,
    };
    const shortResult = optimizeWorkload(tooShortPrefix);
    expect(shortResult.levers.promptCaching).toBe(0);
  });

  it("5. applies batch pricing only when provider supports Batch API", () => {
    const openAiBatch: WorkloadLine = {
      ...baseChatWorkload,
      qualityRequirement: "must-stay-frontier",
      repeatedPrefixPct: 0,
      batchEligiblePct: 100,
    };
    const batchRes = optimizeWorkload(openAiBatch);
    expect(batchRes.levers.batchProcessing).toBeGreaterThan(0);

    // Groq Llama 3.1 8B does not support Batch API
    const groqNoBatch: WorkloadLine = {
      ...baseChatWorkload,
      provider: "hosted-open-weight",
      model: "llama-3.1-8b-instant",
      qualityRequirement: "cheapest-that-works",
      repeatedPrefixPct: 0,
      batchEligiblePct: 100,
    };
    const groqRes = optimizeWorkload(groqNoBatch);
    expect(groqRes.levers.batchProcessing).toBe(0);
  });

  it("6. applies intelligent routing on non-batch real-time traffic when eligible", () => {
    const routable: WorkloadLine = {
      ...baseChatWorkload,
      qualityRequirement: "good-enough",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    };
    const res = optimizeWorkload(routable);
    expect(res.levers.intelligentRouting).toBeGreaterThan(0);
    expect(res.routingSplitPct).toBe(40);
  });

  it("7. applies Meterline 20% committed capacity discount on remaining spend", () => {
    const simple: WorkloadLine = {
      id: "wl-cap",
      name: "Simple Smallest",
      provider: "hosted-open-weight",
      model: "llama-3.1-8b-instant",
      monthlyRequests: 1_000_000,
      avgInputTokens: 500,
      avgOutputTokens: 200,
      taskType: "classification-extraction",
      qualityRequirement: "cheapest-that-works",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    };
    const res = optimizeWorkload(simple);
    expect(res.levers.modelDowngrade).toBe(0);
    expect(res.levers.committedCapacity).toBeCloseTo(
      res.currentMonthlyCost * 0.2,
      2
    );
  });

  it("8. prevents double-counting savings across downgrade, caching, batch, routing, and committed capacity", () => {
    const fullLevers: WorkloadLine = {
      ...baseChatWorkload,
      repeatedPrefixPct: 80,
      batchEligiblePct: 50,
    };
    const res = optimizeWorkload(fullLevers);

    // Caching must be computed on the recommended model, NOT the replaced GPT-4o
    const recModel = getModelPricing(res.recommendedModelId)!;
    const maxPossibleRecInputCost =
      (fullLevers.monthlyRequests *
        fullLevers.avgInputTokens *
        recModel.inputPer1M) /
      1_000_000;
    expect(res.levers.promptCaching).toBeLessThanOrEqual(
      maxPossibleRecInputCost
    );
    expect(res.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(res.monthlySavings).toBeLessThanOrEqual(res.currentMonthlyCost);
  });

  it("9. reconciles individual lever savings with total monthly savings", () => {
    const res = optimizeWorkload({
      ...baseChatWorkload,
      repeatedPrefixPct: 60,
      batchEligiblePct: 40,
    });

    const leverSum =
      res.levers.modelDowngrade +
      res.levers.promptCaching +
      res.levers.batchProcessing +
      res.levers.intelligentRouting +
      res.levers.committedCapacity;

    expect(leverSum).toBeCloseTo(res.monthlySavings, 2);
    expect(res.currentMonthlyCost - res.optimizedMonthlyCost).toBeCloseTo(
      res.monthlySavings,
      2
    );
  });

  it("10. rejects invalid or zero-request inputs cleanly", () => {
    expect(() =>
      optimizeWorkload({ ...baseChatWorkload, monthlyRequests: 0 })
    ).toThrow();
    expect(() =>
      optimizeWorkload({ ...baseChatWorkload, repeatedPrefixPct: 120 })
    ).toThrow();
    expect(() =>
      optimizeWorkload({ ...baseChatWorkload, model: "nonexistent-model" })
    ).toThrow();
  });
});
