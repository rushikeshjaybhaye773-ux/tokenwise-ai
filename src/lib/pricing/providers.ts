import type {
  ModelOption,
  ProviderId,
  ProviderInfo,
  QualityRequirement,
  TaskType,
} from "@/types/workload";

export const PROVIDERS: ProviderInfo[] = [
  {
    id: "openai",
    name: "OpenAI",
    shortName: "OpenAI",
    description: "GPT-4o, o-series, and mini models",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    shortName: "Anthropic",
    description: "Claude 3.5 / 3.7 Sonnet, Opus, and Haiku",
  },
  {
    id: "google",
    name: "Google Gemini",
    shortName: "Gemini",
    description: "Gemini 2.5 Pro, Flash, and Flash-Lite",
  },
  {
    id: "mistral",
    name: "Mistral",
    shortName: "Mistral",
    description: "Mistral Large, Medium/Small, and Ministral",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    shortName: "DeepSeek",
    description: "DeepSeek-R1 and DeepSeek-V3 (Chat)",
  },
  {
    id: "hosted-open-weight",
    name: "Hosted Open-Weight (Groq / Together)",
    shortName: "Open-Weight",
    description: "Llama 3.3 70B, Llama 3.1 8B, and Llama 4 / Qwen hosted",
  },
];

/**
 * Day 1 model catalog foundation: flagship, mid-tier, and smallest options
 * for all 6 required providers. Exact verified pricing, cache pricing,
 * batch support, and quality tier mappings are added on Day 2.
 */
export const MODEL_CATALOG: ModelOption[] = [
  // OpenAI
  { id: "gpt-4o", name: "GPT-4o (Flagship)", provider: "openai", tier: "flagship" },
  { id: "gpt-4.1", name: "GPT-4.1 (Flagship)", provider: "openai", tier: "flagship" },
  { id: "gpt-4.1-mini", name: "GPT-4.1 mini (Mid-tier)", provider: "openai", tier: "mid-tier" },
  { id: "gpt-4o-mini", name: "GPT-4o mini (Smallest)", provider: "openai", tier: "smallest" },
  { id: "gpt-4.1-nano", name: "GPT-4.1 nano (Smallest)", provider: "openai", tier: "smallest" },

  // Anthropic
  { id: "claude-opus-4", name: "Claude Opus 4 (Flagship)", provider: "anthropic", tier: "flagship" },
  { id: "claude-sonnet-4", name: "Claude Sonnet 4 (Mid-tier)", provider: "anthropic", tier: "mid-tier" },
  { id: "claude-3-5-haiku", name: "Claude 3.5 Haiku (Smallest)", provider: "anthropic", tier: "smallest" },

  // Google Gemini
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro (Flagship)", provider: "google", tier: "flagship" },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash (Mid-tier)", provider: "google", tier: "mid-tier" },
  { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash-Lite (Smallest)", provider: "google", tier: "smallest" },

  // Mistral
  { id: "mistral-large", name: "Mistral Large (Flagship)", provider: "mistral", tier: "flagship" },
  { id: "mistral-small", name: "Mistral Small (Mid-tier)", provider: "mistral", tier: "mid-tier" },
  { id: "ministral-8b", name: "Ministral 8B (Smallest)", provider: "mistral", tier: "smallest" },

  // DeepSeek
  { id: "deepseek-reasoner", name: "DeepSeek-R1 Reasoner (Flagship)", provider: "deepseek", tier: "flagship" },
  { id: "deepseek-chat", name: "DeepSeek-V3 Chat (Mid-tier / Smallest)", provider: "deepseek", tier: "mid-tier" },

  // Hosted Open-Weight (Groq / Together)
  {
    id: "llama-3.3-70b-versatile",
    name: "Llama 3.3 70B Versatile (Flagship)",
    provider: "hosted-open-weight",
    tier: "flagship",
    hostedBy: "Groq",
  },
  {
    id: "qwen-2.5-32b",
    name: "Qwen 2.5 32B Instruct (Mid-tier)",
    provider: "hosted-open-weight",
    tier: "mid-tier",
    hostedBy: "Together",
  },
  {
    id: "llama-3.1-8b-instant",
    name: "Llama 3.1 8B Instant (Smallest)",
    provider: "hosted-open-weight",
    tier: "smallest",
    hostedBy: "Groq",
  },
];

export function getModelsForProvider(provider: ProviderId): ModelOption[] {
  return MODEL_CATALOG.filter((m) => m.provider === provider);
}

export function isSupportedModel(provider: ProviderId, modelId: string): boolean {
  return MODEL_CATALOG.some((m) => m.provider === provider && m.id === modelId);
}

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat & conversational assistant",
  "classification-extraction": "Classification & extraction",
  summarization: "Summarization",
  "code-generation": "Code generation",
  "rag-qa": "RAG & Q&A",
  "agentic-multi-step": "Agentic & multi-step",
};

export const QUALITY_REQUIREMENT_LABELS: Record<
  QualityRequirement,
  { label: string; description: string }
> = {
  "must-stay-frontier": {
    label: "Must stay frontier",
    description: "Highest reasoning & accuracy; only consider top-tier models",
  },
  "good-enough": {
    label: "Good enough is fine",
    description: "Strong mid-tier quality with substantial cost reduction",
  },
  "cheapest-that-works": {
    label: "Cheapest that works",
    description: "Optimize aggressively for lowest cost meeting task minimum",
  },
};
