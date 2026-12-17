import type { ModelTier, ProviderId, TaskType } from "@/types/workload";

export type QualityTierScore = 1 | 2 | 3;

export interface ModelPricingSpec {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;
  hostedBy?: string;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** Whether prompt/context caching is supported */
  cacheSupport: boolean;
  /** USD per 1M cached read tokens (when cacheSupport is true) */
  cacheReadPer1M: number | null;
  /** USD per 1M cache write tokens (when explicit write surcharge applies, else same as inputPer1M) */
  cacheWritePer1M: number | null;
  /** Minimum prefix tokens typically required for caching */
  cacheMinTokens: number;
  /** Whether asynchronous Batch API is supported */
  batchSupport: boolean;
  /** Batch discount percentage (0 to 50) */
  batchDiscountPct: number;
  /** Official pricing URL */
  pricingUrl: string;
  /** Verification date YYYY-MM-DD */
  verifiedDate: string;
}

export interface LeverBreakdown {
  modelDowngrade: number;
  promptCaching: number;
  batchProcessing: number;
  intelligentRouting: number;
  committedCapacity: number;
}

export interface ModelAlternative {
  modelId: string;
  modelName: string;
  provider: ProviderId;
  qualityTier: QualityTierScore;
  monthlyCost: number;
  savingsVsCurrent: number;
  tradeOff: string;
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  workloadName: string;
  currentProvider: ProviderId;
  currentModelId: string;
  currentModelName: string;
  currentMonthlyCost: number;
  recommendedModelId: string;
  recommendedModelName: string;
  recommendedProvider: ProviderId;
  recommendedQualityTier: QualityTierScore;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPct: number;
  levers: LeverBreakdown;
  /** Estimated savings (downgrade + routing) vs deterministic list-rate levers (caching + batch + committed) */
  estimatedSavings: number;
  deterministicLeverSavings: number;
  routingSplitPct: number;
  routingTargetModelName: string | null;
  topAlternatives: ModelAlternative[];
  explanation: string;
  tradeOffs: string[];
  verifiedDates: string[];
}

export interface PortfolioOptimizationResult {
  workloads: WorkloadOptimizationResult[];
  totalCurrentMonthlySpend: number;
  totalOptimizedMonthlySpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalSavingsPct: number;
  totalLevers: LeverBreakdown;
  totalEstimatedSavings: number;
  totalDeterministicLeverSavings: number;
  assumptions: string[];
  verifiedDate: string;
}

export interface TaskTierPlacement {
  taskType: TaskType;
  tier: QualityTierScore;
  rationale: string;
}
