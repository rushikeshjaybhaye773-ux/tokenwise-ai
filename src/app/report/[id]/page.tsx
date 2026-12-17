import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/database/supabase";
import { sanitizePublicReport } from "@/lib/reports/sanitize";
import { ReportView } from "@/components/reports/report-view";
import { ShareBar } from "@/components/reports/share-bar";
import { Badge } from "@/components/ui/form-controls";
import { Button } from "@/components/ui/button";

async function loadPublicReport(id: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("public_reports")
    .select("id, workloads_json, result_json, created_at")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return sanitizePublicReport(data);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await loadPublicReport(id);
  if (!report) {
    return {
      title: "Report Not Found — TokenWise AI",
    };
  }

  const annual = report.result.totalAnnualSavings.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  const monthly = report.result.totalMonthlySavings.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  const title = `TokenWise AI Report: ${annual}/yr Potential LLM Savings`;
  const description = `Save ${monthly}/mo (${report.result.totalSavingsPct}%) across ${report.workloads.length} LLM workload(s) without sacrificing quality.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function PublicReportContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await loadPublicReport(id);
  if (!report) {
    notFound();
  }

  const requestVolumes = Object.fromEntries(
    report.workloads.map((w) => [w.id, w.monthlyRequests])
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="emerald" className="mb-2">
            Public Shareable Report (PII Stripped)
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            LLM Cost Optimization Report
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Report ID: {report.id} • Generated{" "}
            {new Date(report.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ShareBar
            title={`TokenWise AI Report — ${report.result.totalSavingsPct}% LLM Savings`}
          />
          <Link href="/calculator">
            <Button size="sm">
              Analyze Your Own Stack
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      <ReportView result={report.result} requestVolumes={requestVolumes} />
    </div>
  );
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
      }
    >
      <PublicReportContent params={params} />
    </Suspense>
  );
}
