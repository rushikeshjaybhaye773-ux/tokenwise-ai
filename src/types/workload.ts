export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "hosted-open-weight";

export type ModelTier = "flagship" | "mid-tier" | "smallest";

export type TaskType =
  | "chat"
  | "classification-extraction"
  | "summarization"
  | "code-generation"
  | "rag-qa"
  | "agentic-multi-step";

export type QualityRequirement =
  | "must-stay-frontier"
  | "good-enough"
  | "cheapest-that-works";

export interface ModelOption {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;
  /** Note: Full verified pricing & benchmarks will be populated on Day 2 */
  hostedBy?: string;
}

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  shortName: string;
  description: string;
}

export interface WorkloadLine {
  id: string;
  name: string;
  provider: ProviderId;
  model: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: number;
  batchEligiblePct: number;
}
