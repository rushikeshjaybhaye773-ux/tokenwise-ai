import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/database/supabase";
import { sanitizePublicReport } from "@/lib/reports/sanitize";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !/^[a-zA-Z0-9_-]{4,64}$/.test(id)) {
    return NextResponse.json(
      { code: "INVALID_ID", message: "Invalid report ID." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { code: "DATABASE_UNAVAILABLE", message: "Database is not configured." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("public_reports")
    .select("id, workloads_json, result_json, created_at")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Report not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(sanitizePublicReport(data));
}
