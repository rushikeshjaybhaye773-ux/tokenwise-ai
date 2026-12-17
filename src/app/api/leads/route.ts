import { NextResponse } from "next/server";
import { z } from "zod";
import { optimizePortfolio } from "@/lib/cost-engine/calculator";
import { getSupabaseAdmin } from "@/lib/database/supabase";
import { sendReportEmail } from "@/lib/email/resend";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { workloadListSchema } from "@/lib/validation/workload";

const MAX_LEAD_BODY_BYTES = 32_768;

const leadSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  companyName: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  monthlySpendBand: z.string().trim().max(60).optional().default(""),
  wantsConsultation: z.boolean().optional().default(false),
  workloads: workloadListSchema,
});

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_LEAD_BODY_BYTES) {
    return NextResponse.json(
      { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_LEAD_BODY_BYTES) {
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

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid lead submission.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rl = await checkRateLimit("leads", ip, 5, 600);
  if (rl.storageAvailable && !rl.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message:
          "Too many submissions from your IP. Please try again in a few minutes.",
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
          "Database storage is not configured yet (Supabase environment variables missing).",
      },
      { status: 503 }
    );
  }

  const result = optimizePortfolio(parsed.data.workloads);
  const reportId = `tw-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

  const { error: reportErr } = await supabase.from("public_reports").insert({
    id: reportId,
    workloads_json: parsed.data.workloads,
    result_json: result,
    total_current_monthly: result.totalCurrentMonthlySpend,
    total_optimized_monthly: result.totalOptimizedMonthlySpend,
    total_monthly_savings: result.totalMonthlySavings,
    total_annual_savings: result.totalAnnualSavings,
  });

  if (reportErr) {
    return NextResponse.json(
      { code: "DB_ERROR", message: "Failed to persist public report." },
      { status: 500 }
    );
  }

  const { error: leadErr } = await supabase.from("leads").insert({
    report_id: reportId,
    email: parsed.data.email,
    company_name: parsed.data.companyName || null,
    role: parsed.data.role || null,
    monthly_spend_band: parsed.data.monthlySpendBand || null,
    wants_consultation: parsed.data.wantsConsultation,
  });

  if (leadErr) {
    return NextResponse.json(
      { code: "DB_ERROR", message: "Failed to persist lead record." },
      { status: 500 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const publicUrl = `${baseUrl}/report/${reportId}`;

  const emailStatus = await sendReportEmail({
    to: parsed.data.email,
    reportUrl: publicUrl,
    monthlySavings: result.totalMonthlySavings,
    annualSavings: result.totalAnnualSavings,
  });

  return NextResponse.json({
    reportId,
    publicUrl,
    emailSent: emailStatus.sent,
    emailNote: emailStatus.reason,
  });
}
