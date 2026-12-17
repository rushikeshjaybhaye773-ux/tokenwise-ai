import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/database/supabase";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const subscriptionSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  watchedModels: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  reportId: z.string().trim().max(64).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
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

  const parsed = subscriptionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid subscription input.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rl = await checkRateLimit("subscriptions", ip, 5, 600);
  if (rl.storageAvailable && !rl.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many subscription requests. Please try again later.",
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
          "Subscription storage is not configured yet (Supabase environment variables missing).",
      },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("price_drop_subscriptions").insert({
    email: parsed.data.email,
    report_id: parsed.data.reportId ?? null,
    watched_models: parsed.data.watchedModels,
  });

  if (error) {
    return NextResponse.json(
      { code: "DB_ERROR", message: "Failed to save price-drop subscription." },
      { status: 500 }
    );
  }

  return NextResponse.json({ subscribed: true });
}
