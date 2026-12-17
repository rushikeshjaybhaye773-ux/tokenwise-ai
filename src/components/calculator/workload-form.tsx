"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Info,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  createEmptyWorkloadLine,
  generateWorkloadId,
  SAMPLE_WORKLOADS,
  useWorkloadStorage,
} from "@/hooks/use-workload-storage";
import type { ExtractedWorkloadItem } from "@/lib/ai/intake-schema";
import {
  validateWorkloadLine,
  type WorkloadLineErrors,
} from "@/lib/validation/workload";
import type { WorkloadLine } from "@/types/workload";
import { WorkloadLineCard } from "@/components/calculator/workload-line-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/form-controls";

export function WorkloadForm() {
  const router = useRouter();
  const { workloads, setWorkloads, hydrated } = useWorkloadStorage();
  const [errorsById, setErrorsById] = React.useState<
    Record<string, WorkloadLineErrors>
  >({});
  const [plainEnglishInput, setPlainEnglishInput] = React.useState("");
  const [intakeLoading, setIntakeLoading] = React.useState(false);
  const [intakeError, setIntakeError] = React.useState<string | null>(null);
  const [aiCapReached, setAiCapReached] = React.useState(false);
  const [inferredReview, setInferredReview] = React.useState<
    Array<{ name: string; inferredFields: string[]; assumptions: string }>
  >([]);

  const handleUpdateLine = (updated: WorkloadLine) => {
    setWorkloads((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    const check = validateWorkloadLine(updated);
    setErrorsById((prev) => ({
      ...prev,
      [updated.id]: check.errors,
    }));
  };

  const handleAddLine = () => {
    if (workloads.length >= 20) return;
    setWorkloads((prev) => [...prev, createEmptyWorkloadLine(prev.length + 1)]);
  };

  const handleDuplicateLine = (line: WorkloadLine) => {
    if (workloads.length >= 20) return;
    const copy: WorkloadLine = {
      ...line,
      id: generateWorkloadId(),
      name: `${line.name} (Copy)`,
    };
    setWorkloads((prev) => [...prev, copy]);
  };

  const handleRemoveLine = (id: string) => {
    if (workloads.length <= 1) return;
    setWorkloads((prev) => prev.filter((item) => item.id !== id));
    setErrorsById((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleLoadSample = () => {
    setWorkloads(
      SAMPLE_WORKLOADS.map((item) => ({
        ...item,
        id: generateWorkloadId(),
      }))
    );
    setErrorsById({});
    setInferredReview([]);
    setIntakeError(null);
  };

  const handleReset = () => {
    setWorkloads([createEmptyWorkloadLine(1)]);
    setErrorsById({});
    setInferredReview([]);
    setIntakeError(null);
  };

  const handleExtractIntake = async () => {
    const trimmed = plainEnglishInput.trim();
    if (trimmed.length < 10) {
      setIntakeError(
        "Please enter at least 10 characters describing your LLM workload."
      );
      return;
    }

    setIntakeLoading(true);
    setIntakeError(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const data = (await res.json()) as {
        code?: string;
        message?: string;
        workloads?: ExtractedWorkloadItem[];
      };

      if (!res.ok || !data.workloads) {
        if (data.code === "DAILY_CAP_REACHED") {
          setAiCapReached(true);
        }
        setIntakeError(
          data.message ??
            "Could not extract workloads automatically. Please use the manual form below."
        );
        return;
      }

      const mapped: WorkloadLine[] = data.workloads.map((item) => ({
        id: generateWorkloadId(),
        name: item.name,
        provider: item.provider,
        model: item.model,
        monthlyRequests: item.monthlyRequests,
        avgInputTokens: item.avgInputTokens,
        avgOutputTokens: item.avgOutputTokens,
        taskType: item.taskType,
        qualityRequirement: item.qualityRequirement,
        repeatedPrefixPct: item.repeatedPrefixPct,
        batchEligiblePct: item.batchEligiblePct,
      }));

      setWorkloads(mapped);
      setErrorsById({});
      setInferredReview(
        data.workloads.map((w) => ({
          name: w.name,
          inferredFields: w.inferredFields,
          assumptions: w.assumptions ?? "",
        }))
      );
    } catch {
      setIntakeError(
        "Network error while contacting AI intake. Please use the manual form below."
      );
    } finally {
      setIntakeLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, WorkloadLineErrors> = {};
    let hasError = false;

    for (const line of workloads) {
      const res = validateWorkloadLine(line);
      if (!res.success) {
        hasError = true;
        nextErrors[line.id] = res.errors;
      }
    }

    setErrorsById(nextErrors);
    if (hasError) {
      return;
    }

    router.push("/results");
  };

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Plain-English AI Intake */}
      <Card className="border-emerald-200/80 dark:border-emerald-900/60">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles
                className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <CardTitle className="text-base">
                Describe Your Workload in Plain English
              </CardTitle>
            </div>
            <Badge variant={aiCapReached ? "amber" : "emerald"}>
              {aiCapReached
                ? "Daily AI Cap Reached — Manual Mode"
                : "Optional AI Intake (Gemini)"}
            </Badge>
          </div>
          <CardDescription>
            Paste a plain-English summary and we will extract structured
            workload lines for you to review and edit before calculating costs.
            Manual entry below always works without AI.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            rows={3}
            maxLength={1500}
            disabled={aiCapReached || intakeLoading}
            value={plainEnglishInput}
            onChange={(e) => setPlainEnglishInput(e.target.value)}
            placeholder='Example: "We run a customer support chatbot with 40,000 requests per month on GPT-4o and a nightly classification job processing 200,000 tickets."'
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {plainEnglishInput.length}/1500 chars • AI is used only for intake
              parsing, never for cost math.
            </p>
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={handleExtractIntake}
              disabled={aiCapReached || intakeLoading}
            >
              {intakeLoading ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  Extracting...
                </>
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Extract Workloads
                </>
              )}
            </Button>
          </div>

          {intakeError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <span>{intakeError}</span>
            </div>
          )}

          {inferredReview.length > 0 && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/80 p-4 text-xs text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
            >
              <div className="flex items-center gap-2 font-semibold">
                <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Review Extracted Fields Before Calculating (Inferred vs.
                  Provided)
                </span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {inferredReview.map((item, idx) => (
                  <li key={`${item.name}-${idx}`}>
                    <span className="font-medium">{item.name}:</span>{" "}
                    {item.inferredFields.length > 0 ? (
                      <>
                        Inferred{" "}
                        <code className="rounded bg-emerald-100 px-1 py-0.5 font-mono dark:bg-emerald-900/60">
                          {item.inferredFields.join(", ")}
                        </code>
                        {item.assumptions ? ` — ${item.assumptions}` : ""}
                      </>
                    ) : (
                      "All fields were explicitly provided."
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dynamic Multi-Line Workload Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Workload Lines ({workloads.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically saved in your browser&apos;s LocalStorage across
              reloads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadSample}
              type="button"
            >
              Load Sample Workload
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              type="button"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleAddLine}
              type="button"
              disabled={workloads.length >= 20}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Workload Line
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {workloads.map((line, idx) => (
            <WorkloadLineCard
              key={line.id}
              line={line}
              index={idx}
              errors={errorsById[line.id] ?? {}}
              canRemove={workloads.length > 1}
              onChange={handleUpdateLine}
              onDuplicate={() => handleDuplicateLine(line)}
              onRemove={() => handleRemoveLine(line.id)}
            />
          ))}
        </div>

        <div className="flex flex-col items-stretch justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All inputs are validated for safe numeric ranges and valid
            provider/model pairs.
          </p>
          <Button type="submit" size="lg">
            Calculate Optimization &amp; Savings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </form>
    </div>
  );
}
