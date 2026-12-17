import { NextResponse } from "next/server";
import { extractWorkloadsWithGemini } from "@/lib/ai/gemini-intake";
import {
  INTAKE_MAX_BODY_BYTES,
  intakeRequestSchema,
} from "@/lib/ai/intake-schema";
import {
  calculateActualGeminiMicrodollars,
  checkRateLimit,
  estimateWorstCaseMicrodollars,
  getClientIp,
  reconcileDailySpend,
  reserveDailySpend,
} from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > INTAKE_MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        code: "PAYLOAD_TOO_LARGE",
        message: "Request body exceeds maximum allowed size.",
      },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > INTAKE_MAX_BODY_BYTES) {
      return NextResponse.json(
        {
          code: "PAYLOAD_TOO_LARGE",
          message: "Request body exceeds maximum allowed size.",
        },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { code: "INVALID_JSON", message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = intakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid input.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit("intake", ip, 10, 600);
  if (!rateLimit.storageAvailable) {
    return NextResponse.json(
      {
        code: "BUDGET_STORAGE_UNAVAILABLE",
        message:
          "AI intake is temporarily disabled because rate-limit and spend-cap storage is unavailable. Please use the manual form below.",
      },
      { status: 503 }
    );
  }
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message:
          "Too many AI intake requests from your IP. Please wait a few minutes or use the manual form below.",
      },
      { status: 429 }
    );
  }

  const worstCaseMicrodollars = estimateWorstCaseMicrodollars(
    parsed.data.description.length
  );
  const reservation = await reserveDailySpend(worstCaseMicrodollars);
  if (!reservation.allowed) {
    if (reservation.reason === "STORAGE_UNAVAILABLE") {
      return NextResponse.json(
        {
          code: "BUDGET_STORAGE_UNAVAILABLE",
          message:
            "AI intake is disabled because spend-cap storage is unavailable. Please use the manual form below.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        code: "DAILY_CAP_REACHED",
        message:
          "The $5/day AI intake budget has been reached for today. Manual workload entry remains 100% available below.",
      },
      { status: 429 }
    );
  }

  try {
    const result = await extractWorkloadsWithGemini(parsed.data.description);
    const actualMicrodollars = calculateActualGeminiMicrodollars(
      result.promptTokens,
      result.outputTokens
    );
    await reconcileDailySpend(
      reservation.reservedMicrodollars,
      actualMicrodollars
    );

    return NextResponse.json({
      workloads: result.data.workloads,
    });
  } catch (err) {
    // Reconcile worst-case reservation down to 0 if Gemini failed before billing
    await reconcileDailySpend(reservation.reservedMicrodollars, 0);
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    return NextResponse.json(
      {
        code: isTimeout ? "AI_TIMEOUT" : "AI_INTAKE_FAILED",
        message:
          "Could not parse your description automatically. Please enter or adjust your workload manually below.",
      },
      { status: isTimeout ? 504 : 422 }
    );
  }
}
