"use client";

import * as React from "react";
import { Copy, Trash2 } from "lucide-react";
import {
  getModelsForProvider,
  PROVIDERS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPE_LABELS,
} from "@/lib/pricing/providers";
import type { WorkloadLineErrors } from "@/lib/validation/workload";
import type {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/types/workload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";

interface WorkloadLineCardProps {
  line: WorkloadLine;
  index: number;
  errors: WorkloadLineErrors;
  canRemove: boolean;
  onChange: (updated: WorkloadLine) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export function WorkloadLineCard({
  line,
  index,
  errors,
  canRemove,
  onChange,
  onDuplicate,
  onRemove,
}: WorkloadLineCardProps) {
  const availableModels = React.useMemo(
    () => getModelsForProvider(line.provider),
    [line.provider]
  );

  const handleProviderChange = (newProvider: ProviderId) => {
    const models = getModelsForProvider(newProvider);
    onChange({
      ...line,
      provider: newProvider,
      model: models[0]?.id ?? "",
    });
  };

  const handleNumberChange = (
    field:
      | "monthlyRequests"
      | "avgInputTokens"
      | "avgOutputTokens"
      | "repeatedPrefixPct"
      | "batchEligiblePct",
    raw: string
  ) => {
    const parsed = raw === "" ? 0 : Number(raw);
    onChange({
      ...line,
      [field]: Number.isNaN(parsed) ? 0 : parsed,
    });
  };

  const fieldId = (name: string) => `${line.id}-${name}`;

  return (
    <Card className="transition-colors">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-semibold text-white dark:bg-slate-800">
            {index + 1}
          </span>
          <CardTitle className="text-base">
            {line.name.trim() || `Workload ${index + 1}`}
          </CardTitle>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onDuplicate}
            aria-label={`Duplicate ${line.name || `Workload ${index + 1}`}`}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Duplicate</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label={`Remove ${line.name || `Workload ${index + 1}`}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Remove</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Workload Name */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Label htmlFor={fieldId("name")}>Workload Name</Label>
            <Input
              id={fieldId("name")}
              value={line.name}
              onChange={(e) => onChange({ ...line, name: e.target.value })}
              placeholder="e.g., Customer Support Chatbot"
              className="mt-1.5"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.name}
              </p>
            )}
          </div>

          {/* Provider */}
          <div>
            <Label htmlFor={fieldId("provider")}>Current Provider</Label>
            <Select
              id={fieldId("provider")}
              value={line.provider}
              onChange={(e) =>
                handleProviderChange(e.target.value as ProviderId)
              }
              className="mt-1.5"
            >
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
            {errors.provider && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.provider}
              </p>
            )}
          </div>

          {/* Model */}
          <div>
            <Label htmlFor={fieldId("model")}>Current Model</Label>
            <Select
              id={fieldId("model")}
              value={line.model}
              onChange={(e) => onChange({ ...line, model: e.target.value })}
              className="mt-1.5"
              aria-invalid={Boolean(errors.model)}
            >
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
            {errors.model && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.model}
              </p>
            )}
          </div>

          {/* Monthly Requests */}
          <div>
            <Label htmlFor={fieldId("monthlyRequests")}>
              Monthly Request Count
            </Label>
            <Input
              id={fieldId("monthlyRequests")}
              type="number"
              min={1}
              step={1}
              value={line.monthlyRequests}
              onChange={(e) =>
                handleNumberChange("monthlyRequests", e.target.value)
              }
              className="mt-1.5"
              aria-invalid={Boolean(errors.monthlyRequests)}
            />
            {errors.monthlyRequests && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.monthlyRequests}
              </p>
            )}
          </div>

          {/* Avg Input Tokens */}
          <div>
            <Label htmlFor={fieldId("avgInputTokens")}>
              Avg Input Tokens / Request
            </Label>
            <Input
              id={fieldId("avgInputTokens")}
              type="number"
              min={1}
              step={1}
              value={line.avgInputTokens}
              onChange={(e) =>
                handleNumberChange("avgInputTokens", e.target.value)
              }
              className="mt-1.5"
              aria-invalid={Boolean(errors.avgInputTokens)}
            />
            {errors.avgInputTokens && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.avgInputTokens}
              </p>
            )}
          </div>

          {/* Avg Output Tokens */}
          <div>
            <Label htmlFor={fieldId("avgOutputTokens")}>
              Avg Output Tokens / Request
            </Label>
            <Input
              id={fieldId("avgOutputTokens")}
              type="number"
              min={1}
              step={1}
              value={line.avgOutputTokens}
              onChange={(e) =>
                handleNumberChange("avgOutputTokens", e.target.value)
              }
              className="mt-1.5"
              aria-invalid={Boolean(errors.avgOutputTokens)}
            />
            {errors.avgOutputTokens && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.avgOutputTokens}
              </p>
            )}
          </div>

          {/* Task Type */}
          <div>
            <Label htmlFor={fieldId("taskType")}>Task Type</Label>
            <Select
              id={fieldId("taskType")}
              value={line.taskType}
              onChange={(e) =>
                onChange({ ...line, taskType: e.target.value as TaskType })
              }
              className="mt-1.5"
            >
              {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((key) => (
                <option key={key} value={key}>
                  {TASK_TYPE_LABELS[key]}
                </option>
              ))}
            </Select>
          </div>

          {/* Quality Requirement */}
          <div>
            <Label htmlFor={fieldId("qualityRequirement")}>
              Quality Requirement
            </Label>
            <Select
              id={fieldId("qualityRequirement")}
              value={line.qualityRequirement}
              onChange={(e) =>
                onChange({
                  ...line,
                  qualityRequirement: e.target.value as QualityRequirement,
                })
              }
              className="mt-1.5"
            >
              {(
                Object.keys(QUALITY_REQUIREMENT_LABELS) as QualityRequirement[]
              ).map((key) => (
                <option key={key} value={key}>
                  {QUALITY_REQUIREMENT_LABELS[key].label}
                </option>
              ))}
            </Select>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {QUALITY_REQUIREMENT_LABELS[line.qualityRequirement].description}
            </p>
          </div>

          {/* Repeated Prefix % */}
          <div>
            <Label htmlFor={fieldId("repeatedPrefixPct")}>
              Repeated Input Prefix (%)
            </Label>
            <Input
              id={fieldId("repeatedPrefixPct")}
              type="number"
              min={0}
              max={100}
              step={1}
              value={line.repeatedPrefixPct}
              onChange={(e) =>
                handleNumberChange("repeatedPrefixPct", e.target.value)
              }
              className="mt-1.5"
              aria-invalid={Boolean(errors.repeatedPrefixPct)}
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              System prompt or shared context eligible for caching
            </p>
            {errors.repeatedPrefixPct && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.repeatedPrefixPct}
              </p>
            )}
          </div>

          {/* Batch-Eligible % */}
          <div>
            <Label htmlFor={fieldId("batchEligiblePct")}>
              Batch-Eligible Requests (%)
            </Label>
            <Input
              id={fieldId("batchEligiblePct")}
              type="number"
              min={0}
              max={100}
              step={1}
              value={line.batchEligiblePct}
              onChange={(e) =>
                handleNumberChange("batchEligiblePct", e.target.value)
              }
              className="mt-1.5"
              aria-invalid={Boolean(errors.batchEligiblePct)}
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Traffic that can wait up to 24 hours
            </p>
            {errors.batchEligiblePct && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.batchEligiblePct}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
