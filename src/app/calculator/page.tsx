import type { Metadata } from "next";
import { WorkloadForm } from "@/components/calculator/workload-form";

export const metadata: Metadata = {
  title: "Workload Calculator — TokenWise AI",
  description:
    "Enter your LLM API workloads across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and hosted open-weight models.",
};

export default function CalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          LLM Workload Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Add each distinct LLM workload below. Your entries are persisted
          locally in your browser so you never lose your progress on reload.
        </p>
      </div>

      <WorkloadForm />
    </div>
  );
}
