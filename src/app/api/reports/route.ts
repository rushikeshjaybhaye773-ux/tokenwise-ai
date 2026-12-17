import { NextResponse } from "next/server";
import { optimizePortfolio } from "@/lib/cost-engine/calculator";
import { getSupabaseAdmin } from "@/lib/database/supabase";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { workloadListSchema } from "@/lib/validation/workload";

const MAX_REPORT_BODY_BYTES = 32_768;

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_REPORT_BODY_BYTES) {
    return NextResponse.json(
      { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_REPORT_BODY_BYTES) {
      return NextResponse.json(
        { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large." },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { code: "INVALID_JSON", message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = workloadListSchema.safeParse(
    (body as { workloads?: unknown })?.workloads
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid workload data.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rl = await checkRateLimit("reports", ip, 20, 600);
  if (rl.storageAvailable && !rl.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many report requests. Please try again in a few minutes.",
      },
      { status: 429 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        code: "DATABASE_UNAVAILABLE",
        message:
          "Report persistence is not configured yet (Supabase environment variables missing).",
      },
      { status: 503 }
    );
  }

  const result = optimizePortfolio(parsed.data);
  const reportId = `tw-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

  const { error } = await supabase.from("public_reports").insert({
    id: reportId,
    workloads_json: parsed.data,
    result_json: result,
    total_current_monthly: result.totalCurrentMonthlySpend,
    total_optimized_monthly: result.totalOptimizedMonthlySpend,
    total_monthly_savings: result.totalMonthlySavings,
    total_annual_savings: result.totalAnnualSavings,
  });

  if (error) {
    return NextResponse.json(
      { code: "DB_INSERT_ERROR", message: "Failed to save report." },
      { status: 500 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  return NextResponse.json({
    reportId,
    publicUrl: `${baseUrl}/report/${reportId}`,
  });
}
