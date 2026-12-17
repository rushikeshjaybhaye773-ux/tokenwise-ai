import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2, Info, ShieldCheck } from "lucide-react";
import type { PortfolioOptimizationResult } from "@/types/cost-engine";
import { Badge } from "@/components/ui/form-controls";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CostCharts = dynamic(
  () =>
    import("@/components/dashboard/cost-charts").then((mod) => mod.CostCharts),
  {
    loading: () => (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      </div>
    ),
  }
);

function usd(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

interface ReportViewProps {
  result: PortfolioOptimizationResult;
  requestVolumes?: Record<string, number>;
}

export function ReportView({ result, requestVolumes }: ReportViewProps) {
  return (
    <div className="space-y-8">
      {/* Headline KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Current Monthly Spend
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {usd(result.totalCurrentMonthlySpend)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-emerald-300 dark:border-emerald-800">
          <CardHeader className="pb-2">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Optimized Monthly Spend
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              {usd(result.totalOptimizedMonthlySpend)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Monthly Savings
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">
              {usd(result.totalMonthlySavings)}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {result.totalSavingsPct}% reduction
            </p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 text-white dark:bg-slate-950">
          <CardHeader className="pb-2">
            <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
              Annual Savings
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-white">
              {usd(result.totalAnnualSavings)}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {usd(result.totalEstimatedSavings)} est. +{" "}
              {usd(result.totalDeterministicLeverSavings)} list levers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <CostCharts result={result} />

      {/* Per-Workload Breakdown */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Per-Workload Optimization Breakdown
        </h2>

        {result.workloads.map((w) => {
          const volume = requestVolumes?.[w.workloadId];
          return (
            <Card key={w.workloadId}>
              <CardHeader className="border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{w.workloadName}</CardTitle>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span>
                        {w.currentModelName} ({usd(w.currentMonthlyCost)}/mo)
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {w.recommendedModelName} ({usd(w.optimizedMonthlyCost)}
                        /mo)
                      </span>
                      {volume !== undefined && (
                        <span className="text-slate-400">
                          • {volume.toLocaleString()} req/mo
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="emerald">
                      Save {usd(w.monthlySavings)}/mo ({w.savingsPct}%)
                    </Badge>
                    <Badge variant="default">
                      Tier {w.recommendedQualityTier}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 pt-5">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {w.explanation}
                </p>

                {/* Sequential Lever Pills */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500">Downgrade</p>
                    <p className="font-mono text-sm font-semibold">
                      {usd(w.levers.modelDowngrade)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500">Prompt Caching</p>
                    <p className="font-mono text-sm font-semibold">
                      {usd(w.levers.promptCaching)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500">Batch API</p>
                    <p className="font-mono text-sm font-semibold">
                      {usd(w.levers.batchProcessing)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500">
                      Routing{w.routingSplitPct ? ` (${w.routingSplitPct}%)` : ""}
                    </p>
                    <p className="font-mono text-sm font-semibold">
                      {usd(w.levers.intelligentRouting)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500">
                      Committed (20%)
                    </p>
                    <p className="font-mono text-sm font-semibold">
                      {usd(w.levers.committedCapacity)}
                    </p>
                  </div>
                </div>

                {/* Top 3 Eligible Model Alternatives */}
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Top 3 Eligible Model Alternatives (Before Levers)
                  </h4>
                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                        <tr>
                          <th className="px-3 py-2 font-medium">Model</th>
                          <th className="px-3 py-2 font-medium">Tier</th>
                          <th className="px-3 py-2 font-medium">
                            Base Monthly Cost
                          </th>
                          <th className="px-3 py-2 font-medium">Trade-off</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {w.topAlternatives.map((alt) => (
                          <tr key={alt.modelId}>
                            <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">
                              {alt.modelName}
                            </td>
                            <td className="px-3 py-2">Tier {alt.qualityTier}</td>
                            <td className="px-3 py-2 font-mono">
                              {usd(alt.monthlyCost)}
                            </td>
                            <td className="px-3 py-2 text-slate-600 dark:text-slate-400">
                              {alt.tradeOff}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Trade-offs */}
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {w.tradeOffs.map((t) => (
                    <li key={t} className="flex items-start gap-1.5">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Assumptions & Pricing Verification */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Calculation Assumptions &amp; Pricing Verification
            </CardTitle>
            <Badge variant="default">
              Pricing Verified: {result.verifiedDate}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {result.assumptions.map((assumption) => (
              <li key={assumption} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{assumption}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
