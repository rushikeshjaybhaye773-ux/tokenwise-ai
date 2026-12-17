import { ImageResponse } from "next/og";
import { getSupabaseAdmin } from "@/lib/database/supabase";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let annualSavings = "$0";
  let monthlySavings = "$0";
  let savingsPct = "0%";

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase
      .from("public_reports")
      .select("total_annual_savings, total_monthly_savings, result_json")
      .eq("id", id)
      .single();

    if (data) {
      annualSavings = Number(data.total_annual_savings).toLocaleString(
        "en-US",
        { style: "currency", currency: "USD", maximumFractionDigits: 0 }
      );
      monthlySavings = Number(data.total_monthly_savings).toLocaleString(
        "en-US",
        { style: "currency", currency: "USD", maximumFractionDigits: 0 }
      );
      const pct = (data.result_json as { totalSavingsPct?: number })
        ?.totalSavingsPct;
      if (typeof pct === "number") {
        savingsPct = `${pct}%`;
      }
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          color: "#f8fafc",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              background: "#10b981",
              color: "#0f172a",
              padding: "10px 18px",
              borderRadius: "10px",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            TokenWise AI
          </div>
          <span style={{ fontSize: "24px", color: "#94a3b8" }}>
            LLM Cost Optimization Report
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <span
            style={{
              fontSize: "28px",
              color: "#34d399",
              textTransform: "uppercase",
              letterSpacing: "2px",
            }}
          >
            Estimated Annual Savings
          </span>
          <span style={{ fontSize: "108px", fontWeight: 800, lineHeight: 1 }}>
            {annualSavings}/yr
          </span>
          <span style={{ fontSize: "34px", color: "#cbd5e1" }}>
            {monthlySavings}/mo ({savingsPct} cost reduction)
          </span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "22px",
            color: "#64748b",
            borderTop: "1px solid #1e293b",
            paddingTop: "24px",
          }}
        >
          <span>Deterministic pricing math • Quality-safe alternatives</span>
          <span>by Meterline</span>
        </div>
      </div>
    ),
    size
  );
}
