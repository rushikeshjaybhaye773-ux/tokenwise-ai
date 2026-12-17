import { z } from "zod";
import { isSupportedModel } from "@/lib/pricing/providers";
import type { ProviderId } from "@/types/workload";

export const providerIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "hosted-open-weight",
]);

export const taskTypeSchema = z.enum([
  "chat",
  "classification-extraction",
  "summarization",
  "code-generation",
  "rag-qa",
  "agentic-multi-step",
]);

export const qualityRequirementSchema = z.enum([
  "must-stay-frontier",
  "good-enough",
  "cheapest-that-works",
]);

export const workloadLineSchema = z
  .object({
    id: z.string().min(1),
    name: z
      .string()
      .trim()
      .min(1, "Workload name is required")
      .max(100, "Workload name must be 100 characters or fewer"),
    provider: providerIdSchema,
    model: z.string().min(1, "Please select a model"),
    monthlyRequests: z
      .number({ message: "Enter a valid number" })
      .int("Monthly requests must be a whole number")
      .min(1, "Monthly requests must be at least 1")
      .max(1_000_000_000, "Monthly requests cannot exceed 1,000,000,000"),
    avgInputTokens: z
      .number({ message: "Enter a valid number" })
      .int("Input tokens must be a whole number")
      .min(1, "Average input tokens must be at least 1")
      .max(2_000_000, "Average input tokens cannot exceed 2,000,000"),
    avgOutputTokens: z
      .number({ message: "Enter a valid number" })
      .int("Output tokens must be a whole number")
      .min(1, "Average output tokens must be at least 1")
      .max(500_000, "Average output tokens cannot exceed 500,000"),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    repeatedPrefixPct: z
      .number({ message: "Enter a valid percentage" })
      .min(0, "Percentage cannot be negative")
      .max(100, "Percentage cannot exceed 100%"),
    batchEligiblePct: z
      .number({ message: "Enter a valid percentage" })
      .min(0, "Percentage cannot be negative")
      .max(100, "Percentage cannot exceed 100%"),
  })
  .refine((data) => isSupportedModel(data.provider as ProviderId, data.model), {
    message: "Selected model is not supported for this provider",
    path: ["model"],
  });

export const workloadListSchema = z
  .array(workloadLineSchema)
  .min(1, "Add at least one workload line")
  .max(20, "Maximum 20 workload lines allowed");

export type WorkloadLineErrors = Partial<Record<keyof z.infer<typeof workloadLineSchema>, string>>;

export function validateWorkloadLine(line: unknown): {
  success: boolean;
  errors: WorkloadLineErrors;
} {
  const result = workloadLineSchema.safeParse(line);
  if (result.success) {
    return { success: true, errors: {} };
  }
  const errors: WorkloadLineErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof WorkloadLineErrors | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors };
}
