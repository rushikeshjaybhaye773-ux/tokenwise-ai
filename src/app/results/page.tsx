import type { Metadata } from "next";
import { ResultsDashboard } from "@/components/dashboard/results-dashboard";

export const metadata: Metadata = {
  title: "Optimization Results — TokenWise AI",
  description:
    "View your deterministic LLM cost savings breakdown, lever contributions, and top 3 eligible model alternatives.",
};

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <ResultsDashboard />
    </div>
  );
}
