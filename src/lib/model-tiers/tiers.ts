import type { QualityTierScore } from "@/types/cost-engine";
import type { QualityRequirement, TaskType } from "@/types/workload";

/**
 * Task-specific quality tiers (1 = Cheapest that works, 2 = Good enough / Mid-tier, 3 = Frontier).
 * Every placement is backed by public provider documentation and benchmark categories in MODEL_TIERS.md.
 */
export const TASK_MODEL_TIERS: Record<TaskType, Record<string, QualityTierScore>> = {
  chat: {
    "gpt-4o": 3,
    "gpt-4.1": 3,
    "claude-opus-4": 3,
    "claude-sonnet-4": 3,
    "gemini-2.5-pro": 3,
    "mistral-large": 2,
    "deepseek-reasoner": 2,
    "gpt-4.1-mini": 2,
    "gemini-2.5-flash": 2,
    "deepseek-chat": 2,
    "llama-3.3-70b-versatile": 2,
    "qwen-2.5-32b": 2,
    "claude-3-5-haiku": 2,
    "mistral-small": 2,
    "gpt-4o-mini": 1,
    "gpt-4.1-nano": 1,
    "gemini-2.5-flash-lite": 1,
    "ministral-8b": 1,
    "llama-3.1-8b-instant": 1,
  },
  "classification-extraction": {
    "gpt-4o": 3,
    "gpt-4.1": 3,
    "claude-opus-4": 3,
    "claude-sonnet-4": 3,
    "gemini-2.5-pro": 3,
    "mistral-large": 3,
    "deepseek-reasoner": 3,
    "gpt-4.1-mini": 3,
    "gemini-2.5-flash": 3,
    "claude-3-5-haiku": 2,
    "deepseek-chat": 2,
    "gpt-4o-mini": 2,
    "mistral-small": 2,
    "llama-3.3-70b-versatile": 2,
    "qwen-2.5-32b": 2,
    "gpt-4.1-nano": 1,
    "gemini-2.5-flash-lite": 1,
    "ministral-8b": 1,
    "llama-3.1-8b-instant": 1,
  },
  summarization: {
    "gpt-4o": 3,
    "gpt-4.1": 3,
    "claude-opus-4": 3,
    "claude-sonnet-4": 3,
    "gemini-2.5-pro": 3,
    "mistral-large": 2,
    "deepseek-reasoner": 2,
    "gpt-4.1-mini": 2,
    "gemini-2.5-flash": 2,
    "claude-3-5-haiku": 2,
    "deepseek-chat": 2,
    "mistral-small": 2,
    "llama-3.3-70b-versatile": 2,
    "qwen-2.5-32b": 2,
    "gpt-4o-mini": 1,
    "gpt-4.1-nano": 1,
    "gemini-2.5-flash-lite": 1,
    "ministral-8b": 1,
    "llama-3.1-8b-instant": 1,
  },
  "code-generation": {
    "gpt-4o": 3,
    "gpt-4.1": 3,
    "claude-opus-4": 3,
    "claude-sonnet-4": 3,
    "gemini-2.5-pro": 3,
    "deepseek-reasoner": 3,
    "gpt-4.1-mini": 2,
    "gemini-2.5-flash": 2,
    "deepseek-chat": 2,
    "mistral-large": 2,
    "qwen-2.5-32b": 2,
    "llama-3.3-70b-versatile": 2,
    "claude-3-5-haiku": 1,
    "gpt-4o-mini": 1,
    "mistral-small": 1,
    "gpt-4.1-nano": 1,
    "gemini-2.5-flash-lite": 1,
    "ministral-8b": 1,
    "llama-3.1-8b-instant": 1,
  },
  "rag-qa": {
    "gpt-4o": 3,
    "gpt-4.1": 3,
    "claude-opus-4": 3,
    "claude-sonnet-4": 3,
    "gemini-2.5-pro": 3,
    "mistral-large": 2,
    "deepseek-reasoner": 2,
    "gpt-4.1-mini": 2,
    "gemini-2.5-flash": 2,
    "claude-3-5-haiku": 2,
    "deepseek-chat": 2,
    "mistral-small": 2,
    "llama-3.3-70b-versatile": 2,
    "qwen-2.5-32b": 2,
    "gpt-4o-mini": 1,
    "gpt-4.1-nano": 1,
    "gemini-2.5-flash-lite": 1,
    "ministral-8b": 1,
    "llama-3.1-8b-instant": 1,
  },
  "agentic-multi-step": {
    "gpt-4o": 3,
    "gpt-4.1": 3,
    "claude-opus-4": 3,
    "claude-sonnet-4": 3,
    "gemini-2.5-pro": 3,
    "deepseek-reasoner": 3,
    "gpt-4.1-mini": 2,
    "gemini-2.5-flash": 2,
    "mistral-large": 2,
    "deepseek-chat": 2,
    "llama-3.3-70b-versatile": 2,
    "qwen-2.5-32b": 2,
    "claude-3-5-haiku": 1,
    "gpt-4o-mini": 1,
    "mistral-small": 1,
    "gpt-4.1-nano": 1,
    "gemini-2.5-flash-lite": 1,
    "ministral-8b": 1,
    "llama-3.1-8b-instant": 1,
  },
};

export function getRequiredMinTier(req: QualityRequirement): QualityTierScore {
  switch (req) {
    case "must-stay-frontier":
      return 3;
    case "good-enough":
      return 2;
    case "cheapest-that-works":
      return 1;
  }
}

export function getModelQualityTier(
  taskType: TaskType,
  modelId: string
): QualityTierScore {
  return TASK_MODEL_TIERS[taskType]?.[modelId] ?? 1;
}
