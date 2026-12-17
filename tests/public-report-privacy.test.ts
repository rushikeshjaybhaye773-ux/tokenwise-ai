import { describe, expect, it } from "vitest";
import { optimizePortfolio } from "@/lib/cost-engine/calculator";
import { sanitizePublicReport } from "@/lib/reports/sanitize";
import type { WorkloadLine } from "@/types/workload";

describe("Public Report Privacy", () => {
  it("strips email, company name, role, and spend band from public report payloads", () => {
    const workloads: WorkloadLine[] = [
      {
        id: "wl-privacy",
        name: "Support Bot",
        provider: "openai",
        model: "gpt-4o",
        monthlyRequests: 10_000,
        avgInputTokens: 1000,
        avgOutputTokens: 300,
        taskType: "chat",
        qualityRequirement: "good-enough",
        repeatedPrefixPct: 40,
        batchEligiblePct: 0,
      },
    ];
    const result = optimizePortfolio(workloads);

    const dbRowWithAccidentalPii = {
      id: "tw-abc123",
      workloads_json: workloads,
      result_json: result,
      created_at: "2026-12-16T12:00:00Z",
      email: "founder@secretstartup.com",
      company_name: "Secret Startup Inc",
      role: "CTO",
      monthly_spend_band: "10000-plus",
    };

    const sanitized = sanitizePublicReport(dbRowWithAccidentalPii);
    const serialized = JSON.stringify(sanitized);

    expect(serialized).not.toContain("founder@secretstartup.com");
    expect(serialized).not.toContain("Secret Startup Inc");
    expect(serialized).not.toContain("monthly_spend_band");
    expect(sanitized.id).toBe("tw-abc123");
    expect(sanitized.result.totalMonthlySavings).toBe(
      result.totalMonthlySavings
    );
  });
});
