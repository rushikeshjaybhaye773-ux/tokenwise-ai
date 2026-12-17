import { getModelQualityTier, getRequiredMinTier } from "@/lib/model-tiers/tiers";
import { getModelPricing, PRICING_CATALOG, PRICING_VERIFIED_DATE } from "@/lib/pricing/catalog";
import { workloadLineSchema } from "@/lib/validation/workload";
import type {
  LeverBreakdown,
  ModelAlternative,
  ModelPricingSpec,
  PortfolioOptimizationResult,
  QualityTierScore,
  WorkloadOptimizationResult,
} from "@/types/cost-engine";
import type { TaskType, WorkloadLine } from "@/types/workload";

export const COMMITTED_CAPACITY_DISCOUNT_RATE = 0.2;

/**
 * Documented easy-request split by task type for intelligent routing.
 * Represents the share of non-batch real-time requests that can safely be
 * routed to a fast Tier-1 model without degrading end-user quality.
 */
export const ROUTING_EASY_SPLIT_BY_TASK: Record<TaskType, number> = {
  "classification-extraction": 0.5,
  summarization: 0.5,
  chat: 0.4,
  "rag-qa": 0.4,
  "code-generation": 0.3,
  "agentic-multi-step": 0.3,
};

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateBaseMonthlyCost(
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  inputPer1M: number,
  outputPer1M: number
): number {
  if (monthlyRequests <= 0 || avgInputTokens < 0 || avgOutputTokens < 0) {
    return 0;
  }
  const perRequest =
    (avgInputTokens * inputPer1M + avgOutputTokens * outputPer1M) / 1_000_000;
  return monthlyRequests * perRequest;
}

function calculatePromptCachingSavings(
  model: ModelPricingSpec,
  monthlyRequests: number,
  avgInputTokens: number,
  repeatedPrefixPct: number
): { savings: number; applied: boolean; reason?: string } {
  if (!model.cacheSupport || model.cacheReadPer1M === null) {
    return {
      savings: 0,
      applied: false,
      reason: `${model.name} does not support prompt caching.`,
    };
  }
  if (repeatedPrefixPct <= 0) {
    return { savings: 0, applied: false };
  }

  const prefixTokens = avgInputTokens * (repeatedPrefixPct / 100);
  if (model.cacheMinTokens > 0 && prefixTokens < model.cacheMinTokens) {
    return {
      savings: 0,
      applied: false,
      reason: `Repeated prefix (${Math.round(prefixTokens)} tokens) is below ${model.name}'s ${model.cacheMinTokens}-token cache minimum.`,
    };
  }

  // Assume 95% cache hit rate on repeated prefix tokens and 5% cache write refresh
  const hitFraction = 0.95;
  const writeFraction = 0.05;
  const standardPrefixCost =
    (monthlyRequests * prefixTokens * model.inputPer1M) / 1_000_000;
  const writeRate = model.cacheWritePer1M ?? model.inputPer1M;
  const cachedPrefixCost =
    (monthlyRequests *
      prefixTokens *
      (hitFraction * model.cacheReadPer1M + writeFraction * writeRate)) /
    1_000_000;

  return {
    savings: Math.max(0, standardPrefixCost - cachedPrefixCost),
    applied: standardPrefixCost > cachedPrefixCost,
  };
}

function describeTradeOff(
  alt: ModelPricingSpec,
  altTier: QualityTierScore,
  currentModel: ModelPricingSpec,
  currentTier: QualityTierScore
): string {
  if (alt.id === currentModel.id) {
    return "Your current model; zero migration effort.";
  }
  if (altTier < currentTier) {
    return `Lower quality tier (Tier ${altTier} vs Tier ${currentTier}); validate on your evaluation set before full cutover.`;
  }
  if (alt.provider !== currentModel.provider) {
    return `Cross-provider switch (${alt.provider}); requires updating SDK/prompt formatting.`;
  }
  return `Same provider (${alt.provider}) and Tier ${altTier} quality with lower token rates.`;
}

export function optimizeWorkload(line: WorkloadLine): WorkloadOptimizationResult {
  const parsed = workloadLineSchema.safeParse(line);
  if (!parsed.success) {
    throw new Error(
      `Invalid workload "${line.name || line.id}": ${parsed.error.issues[0]?.message ?? "validation failed"}`
    );
  }

  const currentModel = getModelPricing(line.model);
  if (!currentModel) {
    throw new Error(`Unsupported model "${line.model}"`);
  }

  const currentCostRaw = calculateBaseMonthlyCost(
    line.monthlyRequests,
    line.avgInputTokens,
    line.avgOutputTokens,
    currentModel.inputPer1M,
    currentModel.outputPer1M
  );

  const requiredMinTier = getRequiredMinTier(line.qualityRequirement);
  const currentQualityTier = getModelQualityTier(line.taskType, currentModel.id);

  // Eligible models that meet the required quality tier for this task type
  const eligibleModels = PRICING_CATALOG.filter(
    (m) => getModelQualityTier(line.taskType, m.id) >= requiredMinTier
  ).map((m) => ({
    spec: m,
    tier: getModelQualityTier(line.taskType, m.id),
    monthlyCost: calculateBaseMonthlyCost(
      line.monthlyRequests,
      line.avgInputTokens,
      line.avgOutputTokens,
      m.inputPer1M,
      m.outputPer1M
    ),
  }));

  eligibleModels.sort((a, b) => a.monthlyCost - b.monthlyCost);

  // Top 3 eligible alternatives
  const topAlternatives: ModelAlternative[] = eligibleModels
    .slice(0, 3)
    .map((item) => ({
      modelId: item.spec.id,
      modelName: item.spec.name,
      provider: item.spec.provider,
      qualityTier: item.tier,
      monthlyCost: round2(item.monthlyCost),
      savingsVsCurrent: round2(Math.max(0, currentCostRaw - item.monthlyCost)),
      tradeOff: describeTradeOff(
        item.spec,
        item.tier,
        currentModel,
        currentQualityTier
      ),
    }));

  // Step 1: Model Downgrade
  const cheapestEligible = eligibleModels[0];
  const shouldDowngrade =
    cheapestEligible !== undefined &&
    cheapestEligible.monthlyCost < currentCostRaw;

  const activeModel = shouldDowngrade ? cheapestEligible.spec : currentModel;
  const activeTier = shouldDowngrade
    ? cheapestEligible.tier
    : currentQualityTier;
  const postDowngradeCost = shouldDowngrade
    ? cheapestEligible.monthlyCost
    : currentCostRaw;
  const downgradeSavingsRaw = Math.max(0, currentCostRaw - postDowngradeCost);

  // Step 2: Prompt Caching (applied on activeModel's input cost, never the replaced model)
  const cachingCheck = calculatePromptCachingSavings(
    activeModel,
    line.monthlyRequests,
    line.avgInputTokens,
    line.repeatedPrefixPct
  );
  const cachingSavingsRaw = Math.min(postDowngradeCost, cachingCheck.savings);
  const postCachingCost = Math.max(0, postDowngradeCost - cachingSavingsRaw);

  // Step 3: Batch Processing (applied to remaining post-caching cost for batch-eligible share)
  const batchFraction = Math.min(1, Math.max(0, line.batchEligiblePct / 100));
  const batchSavingsRaw =
    activeModel.batchSupport && batchFraction > 0
      ? postCachingCost * batchFraction * (activeModel.batchDiscountPct / 100)
      : 0;
  const postBatchCost = Math.max(0, postCachingCost - batchSavingsRaw);

  // Step 4: Intelligent Routing (applied to remaining real-time non-batch traffic)
  const easySplit = ROUTING_EASY_SPLIT_BY_TASK[line.taskType];
  const cheapestTier1 = PRICING_CATALOG.filter(
    (m) => getModelQualityTier(line.taskType, m.id) >= 1
  )
    .map((m) => ({
      spec: m,
      monthlyCost: calculateBaseMonthlyCost(
        line.monthlyRequests,
        line.avgInputTokens,
        line.avgOutputTokens,
        m.inputPer1M,
        m.outputPer1M
      ),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)[0];

  let routingSavingsRaw = 0;
  let routingTargetModelName: string | null = null;
  let appliedRoutingSplitPct = 0;

  if (
    line.qualityRequirement !== "must-stay-frontier" &&
    batchFraction < 1 &&
    cheapestTier1 &&
    cheapestTier1.spec.id !== activeModel.id &&
    cheapestTier1.monthlyCost < postDowngradeCost
  ) {
    const realtimeShare = 1 - batchFraction;
    const activeEffectivePerReq = postBatchCost / line.monthlyRequests;
    const tier1PerReq = cheapestTier1.monthlyCost / line.monthlyRequests;
    const perRoutedReqSavings = Math.max(0, activeEffectivePerReq - tier1PerReq);
    routingSavingsRaw =
      line.monthlyRequests * realtimeShare * easySplit * perRoutedReqSavings;
    if (routingSavingsRaw > 0) {
      routingTargetModelName = cheapestTier1.spec.name;
      appliedRoutingSplitPct = Math.round(easySplit * 100);
    }
  }
  const postRoutingCost = Math.max(0, postBatchCost - routingSavingsRaw);

  // Step 5: Meterline Committed Capacity Discount (flat 20% off remaining list-equivalent spend)
  const committedCapacitySavingsRaw =
    postRoutingCost * COMMITTED_CAPACITY_DISCOUNT_RATE;

  // Round each lever cleanly and reconcile total savings so levers sum exactly
  const currentMonthlyCost = round2(currentCostRaw);
  const levers: LeverBreakdown = {
    modelDowngrade: round2(downgradeSavingsRaw),
    promptCaching: round2(cachingSavingsRaw),
    batchProcessing: round2(batchSavingsRaw),
    intelligentRouting: round2(routingSavingsRaw),
    committedCapacity: round2(committedCapacitySavingsRaw),
  };

  const sumOfLevers = round2(
    levers.modelDowngrade +
      levers.promptCaching +
      levers.batchProcessing +
      levers.intelligentRouting +
      levers.committedCapacity
  );
  const monthlySavings = Math.min(currentMonthlyCost, sumOfLevers);
  const optimizedMonthlyCost = round2(
    Math.max(0, currentMonthlyCost - monthlySavings)
  );
  const annualSavings = round2(monthlySavings * 12);
  const savingsPct =
    currentMonthlyCost > 0
      ? round2((monthlySavings / currentMonthlyCost) * 100)
      : 0;

  const estimatedSavings = round2(
    levers.modelDowngrade + levers.intelligentRouting
  );
  const deterministicLeverSavings = round2(
    levers.promptCaching + levers.batchProcessing + levers.committedCapacity
  );

  const tradeOffs: string[] = [];
  if (shouldDowngrade) {
    tradeOffs.push(
      `Switching from ${currentModel.name} to ${activeModel.name} is an estimated quality-safe move (Tier ${activeTier} for ${line.taskType}); run a small eval before full cutover.`
    );
  }
  if (cachingCheck.reason) {
    tradeOffs.push(cachingCheck.reason);
  }
  if (line.batchEligiblePct > 0 && !activeModel.batchSupport) {
    tradeOffs.push(
      `${activeModel.name} does not offer a 50% Batch API discount; batch savings were not applied.`
    );
  }
  if (appliedRoutingSplitPct > 0 && routingTargetModelName) {
    tradeOffs.push(
      `Intelligent routing assumes ${appliedRoutingSplitPct}% of real-time requests are simple enough for ${routingTargetModelName}.`
    );
  }
  tradeOffs.push(
    "Committed capacity assumes Meterline's flat 20% discount off remaining spend."
  );

  const explanation = shouldDowngrade
    ? `Switching to ${activeModel.name} meets your "${line.qualityRequirement}" requirement for ${line.taskType} while cutting base token costs, and sequential caching, batching, routing, and committed capacity bring total savings to ${savingsPct}%.`
    : `${currentModel.name} is already the most cost-effective eligible model for your "${line.qualityRequirement}" requirement; savings come from deterministic pricing levers (${savingsPct}%).`;

  return {
    workloadId: line.id,
    workloadName: line.name,
    currentProvider: line.provider,
    currentModelId: currentModel.id,
    currentModelName: currentModel.name,
    currentMonthlyCost,
    recommendedModelId: activeModel.id,
    recommendedModelName: activeModel.name,
    recommendedProvider: activeModel.provider,
    recommendedQualityTier: activeTier,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings,
    savingsPct,
    levers,
    estimatedSavings,
    deterministicLeverSavings,
    routingSplitPct: appliedRoutingSplitPct,
    routingTargetModelName,
    topAlternatives,
    explanation,
    tradeOffs,
    verifiedDates: Array.from(
      new Set([currentModel.verifiedDate, activeModel.verifiedDate])
    ),
  };
}

export function optimizePortfolio(
  lines: WorkloadLine[]
): PortfolioOptimizationResult {
  if (lines.length === 0) {
    throw new Error("At least one workload line is required.");
  }

  const results = lines.map(optimizeWorkload);

  const totalCurrentMonthlySpend = round2(
    results.reduce((sum, r) => sum + r.currentMonthlyCost, 0)
  );
  const totalLevers: LeverBreakdown = {
    modelDowngrade: round2(
      results.reduce((sum, r) => sum + r.levers.modelDowngrade, 0)
    ),
    promptCaching: round2(
      results.reduce((sum, r) => sum + r.levers.promptCaching, 0)
    ),
    batchProcessing: round2(
      results.reduce((sum, r) => sum + r.levers.batchProcessing, 0)
    ),
    intelligentRouting: round2(
      results.reduce((sum, r) => sum + r.levers.intelligentRouting, 0)
    ),
    committedCapacity: round2(
      results.reduce((sum, r) => sum + r.levers.committedCapacity, 0)
    ),
  };

  const totalMonthlySavings = round2(
    results.reduce((sum, r) => sum + r.monthlySavings, 0)
  );
  const totalOptimizedMonthlySpend = round2(
    Math.max(0, totalCurrentMonthlySpend - totalMonthlySavings)
  );
  const totalAnnualSavings = round2(totalMonthlySavings * 12);
  const totalSavingsPct =
    totalCurrentMonthlySpend > 0
      ? round2((totalMonthlySavings / totalCurrentMonthlySpend) * 100)
      : 0;

  return {
    workloads: results,
    totalCurrentMonthlySpend,
    totalOptimizedMonthlySpend,
    totalMonthlySavings,
    totalAnnualSavings,
    totalSavingsPct,
    totalLevers,
    totalEstimatedSavings: round2(
      results.reduce((sum, r) => sum + r.estimatedSavings, 0)
    ),
    totalDeterministicLeverSavings: round2(
      results.reduce((sum, r) => sum + r.deterministicLeverSavings, 0)
    ),
    assumptions: [
      "Levers are applied sequentially (Downgrade -> Prompt Caching -> Batch -> Routing -> 20% Committed Capacity) to remaining spend so savings are never double-counted.",
      "Prompt caching assumes a 95% cache hit rate and 5% cache write refresh on the repeated prefix, and only triggers when repeated prefix tokens meet the recommended model's minimum threshold.",
      "Batch discounts (50%) apply only to providers supporting an asynchronous 24-hour Batch API (OpenAI, Anthropic, Google, Mistral).",
      "Intelligent routing uses an explicit easy-request split on remaining real-time traffic (50% classification/summarization, 40% chat/RAG, 30% code/agentic) and is disabled when quality must stay frontier.",
      "Committed capacity reflects Meterline's assumed flat 20% discount on remaining spend.",
    ],
    verifiedDate: PRICING_VERIFIED_DATE,
  };
}
