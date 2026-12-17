import type { PortfolioOptimizationResult } from "@/types/cost-engine";
import type { WorkloadLine } from "@/types/workload";

export interface PublicReportRecord {
  id: string;
  workloads: WorkloadLine[];
  result: PortfolioOptimizationResult;
  createdAt: string;
}

/**
 * Strips all private lead fields (email, companyName, role, spendBand)
 * so public report endpoints and pages can never expose PII.
 */
export function sanitizePublicReport(raw: {
  id: string;
  workloads_json: unknown;
  result_json: unknown;
  created_at: string;
}): PublicReportRecord {
  return {
    id: String(raw.id),
    workloads: raw.workloads_json as WorkloadLine[],
    result: raw.result_json as PortfolioOptimizationResult,
    createdAt: String(raw.created_at),
  };
}
