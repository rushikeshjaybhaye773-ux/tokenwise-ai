import { describe, expect, it } from "vitest";
import { parseGeminiIntakeResponse } from "@/lib/ai/intake-schema";
import {
  checkRateLimit,
  DAILY_SPEND_CAP_MICRODOLLARS,
  estimateWorstCaseMicrodollars,
  type RedisLike,
  reserveDailySpend,
} from "@/lib/security/rate-limit";

function createMockRedis(initialSpend = 0): RedisLike {
  const store = new Map<string, number>();
  const dateKey = `ai:spend:${new Date().toISOString().slice(0, 10)}`;
  if (initialSpend > 0) {
    store.set(dateKey, initialSpend);
  }

  return {
    async incr(key) {
      const next = (store.get(key) ?? 0) + 1;
      store.set(key, next);
      return next;
    },
    async expire() {
      return 1;
    },
    async incrby(key, increment) {
      const next = (store.get(key) ?? 0) + increment;
      store.set(key, next);
      return next;
    },
    async get<T = string>(key: string) {
      const v = store.get(key);
      return (v !== undefined ? String(v) : null) as T | null;
    },
    async eval<T = unknown>(_script: string, keys: string[], args: (string | number)[]) {
      const key = keys[0];
      const reserve = Number(args[0]);
      const cap = Number(args[1]);
      const current = store.get(key) ?? 0;
      if (current + reserve > cap) {
        return [0, current] as T;
      }
      const updated = current + reserve;
      store.set(key, updated);
      return [1, updated] as T;
    },
  };
}

describe("AI Intake Validation & Spend-Cap Security", () => {
  it("1. validates a well-formed Gemini structured workload JSON response", () => {
    const raw = JSON.stringify({
      workloads: [
        {
          name: "Customer Support Chatbot",
          provider: "openai",
          model: "gpt-4o",
          monthlyRequests: 40000,
          avgInputTokens: 1500,
          avgOutputTokens: 350,
          taskType: "chat",
          qualityRequirement: "good-enough",
          repeatedPrefixPct: 50,
          batchEligiblePct: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
          assumptions: "Inferred typical support chat token counts.",
        },
      ],
    });

    const parsed = parseGeminiIntakeResponse(raw);
    expect(parsed.workloads).toHaveLength(1);
    expect(parsed.workloads[0]?.inferredFields).toEqual([
      "avgInputTokens",
      "avgOutputTokens",
    ]);
  });

  it("2. rejects malformed JSON or markdown-broken AI output", () => {
    expect(() => parseGeminiIntakeResponse("not valid json at all")).toThrow(
      /not valid JSON/i
    );
  });

  it("3. rejects AI output with unsupported model or negative/invalid fields", () => {
    const badModel = JSON.stringify({
      workloads: [
        {
          name: "Bad Workload",
          provider: "openai",
          model: "invented-gpt-99",
          monthlyRequests: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good-enough",
          repeatedPrefixPct: 20,
          batchEligiblePct: 0,
          inferredFields: [],
        },
      ],
    });

    expect(() => parseGeminiIntakeResponse(badModel)).toThrow(
      /failed schema validation/i
    );
  });

  it("4. fails closed when Redis spend-cap storage is unavailable", async () => {
    const res = await reserveDailySpend(5000, null);
    expect(res.allowed).toBe(false);
    expect(res.reason).toBe("STORAGE_UNAVAILABLE");

    const rl = await checkRateLimit("intake", "127.0.0.1", 10, 600, null);
    expect(rl.allowed).toBe(false);
    expect(rl.storageAvailable).toBe(false);
  });

  it("5. enforces atomic $5/day spend cap when budget is exhausted", async () => {
    const reserveCost = estimateWorstCaseMicrodollars(200);
    const nearCapRedis = createMockRedis(
      DAILY_SPEND_CAP_MICRODOLLARS - reserveCost + 1
    );

    const blocked = await reserveDailySpend(reserveCost, nearCapRedis);
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toBe("CAP_REACHED");

    const underCapRedis = createMockRedis(0);
    const allowed = await reserveDailySpend(reserveCost, underCapRedis);
    expect(allowed.allowed).toBe(true);
    expect(allowed.reservedMicrodollars).toBe(reserveCost);
  });
});
