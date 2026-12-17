import { z } from "zod";
import { isSupportedModel } from "@/lib/pricing/providers";
import {
  providerIdSchema,
  qualityRequirementSchema,
  taskTypeSchema,
} from "@/lib/validation/workload";
import type { ProviderId } from "@/types/workload";

export const INTAKE_MAX_CHARS = 1500;
export const INTAKE_MAX_BODY_BYTES = 4096;

export const intakeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters describing your workload.")
    .max(
      INTAKE_MAX_CHARS,
      `Description must be ${INTAKE_MAX_CHARS} characters or fewer.`
    ),
});

export const extractedFieldNameSchema = z.enum([
  "name",
  "provider",
  "model",
  "monthlyRequests",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixPct",
  "batchEligiblePct",
]);

export const extractedWorkloadItemSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    provider: providerIdSchema,
    model: z.string().min(1),
    monthlyRequests: z.number().int().min(1).max(1_000_000_000),
    avgInputTokens: z.number().int().min(1).max(2_000_000),
    avgOutputTokens: z.number().int().min(1).max(500_000),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    repeatedPrefixPct: z.number().min(0).max(100),
    batchEligiblePct: z.number().min(0).max(100),
    inferredFields: z.array(extractedFieldNameSchema),
    assumptions: z.string().trim().max(300).optional().default(""),
  })
  .refine((data) => isSupportedModel(data.provider as ProviderId, data.model), {
    message: "Extracted model is not supported for the extracted provider",
    path: ["model"],
  });

export const aiIntakeOutputSchema = z.object({
  workloads: z.array(extractedWorkloadItemSchema).min(1).max(10),
});

export type ExtractedWorkloadItem = z.infer<typeof extractedWorkloadItemSchema>;
export type AiIntakeOutput = z.infer<typeof aiIntakeOutputSchema>;

export function parseGeminiIntakeResponse(rawText: string): AiIntakeOutput {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let json: unknown;
  try {
    json = JSON.parse(cleaned);
  } catch {
    throw new Error("AI response was not valid JSON.");
  }

  const parsed = aiIntakeOutputSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `AI response failed schema validation: ${parsed.error.issues[0]?.message ?? "invalid structure"}`
    );
  }
  return parsed.data;
}
