import {
  parseGeminiIntakeResponse,
  type AiIntakeOutput,
} from "@/lib/ai/intake-schema";
import { MAX_GEMINI_OUTPUT_TOKENS } from "@/lib/security/rate-limit";

export const INTAKE_SYSTEM_PROMPT = `You are a structured workload extraction assistant for TokenWise AI.
Your ONLY job is to convert a user's plain-English description of their LLM API usage into strict JSON matching the schema below.
Do NOT calculate costs or recommend cheaper models.

Allowed providers and exact model IDs:
- "openai": "gpt-4o", "gpt-4.1", "gpt-4.1-mini", "gpt-4o-mini", "gpt-4.1-nano"
- "anthropic": "claude-opus-4", "claude-sonnet-4", "claude-3-5-haiku"
- "google": "gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite"
- "mistral": "mistral-large", "mistral-small", "ministral-8b"
- "deepseek": "deepseek-reasoner", "deepseek-chat"
- "hosted-open-weight": "llama-3.3-70b-versatile", "qwen-2.5-32b", "llama-3.1-8b-instant"

Allowed taskType values:
"chat", "classification-extraction", "summarization", "code-generation", "rag-qa", "agentic-multi-step"

Allowed qualityRequirement values:
"must-stay-frontier", "good-enough", "cheapest-that-works"

Rules:
1. Split distinct workloads mentioned by the user into separate objects in "workloads".
2. If the user does NOT explicitly state a field (such as avgInputTokens, avgOutputTokens, repeatedPrefixPct, batchEligiblePct, or qualityRequirement), infer a reasonable conservative value AND include that field's exact name in "inferredFields".
3. Never include a field in "inferredFields" if the user explicitly stated it.
4. For "GPT-4-class" without a specific model, map to provider "openai", model "gpt-4o", and mark "model" in "inferredFields".
5. Return ONLY valid JSON matching:
{
  "workloads": [
    {
      "name": string,
      "provider": string,
      "model": string,
      "monthlyRequests": integer,
      "avgInputTokens": integer,
      "avgOutputTokens": integer,
      "taskType": string,
      "qualityRequirement": string,
      "repeatedPrefixPct": number (0-100),
      "batchEligiblePct": number (0-100),
      "inferredFields": string[],
      "assumptions": string
    }
  ]
}`;

export interface GeminiIntakeCallResult {
  data: AiIntakeOutput;
  promptTokens: number;
  outputTokens: number;
}

export async function extractWorkloadsWithGemini(
  description: string
): Promise<GeminiIntakeCallResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: INTAKE_SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: description }],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: MAX_GEMINI_OUTPUT_TOKENS,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API returned status ${response.status}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };

  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini API returned an empty response.");
  }

  const data = parseGeminiIntakeResponse(rawText);
  return {
    data,
    promptTokens: payload.usageMetadata?.promptTokenCount ?? 800,
    outputTokens: payload.usageMetadata?.candidatesTokenCount ?? 400,
  };
}
