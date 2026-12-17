import { Redis } from "@upstash/redis";

export const DAILY_SPEND_CAP_USD = 5.0;
export const DAILY_SPEND_CAP_MICRODOLLARS = 5_000_000; // $5.00 in micro-dollars
export const MAX_GEMINI_OUTPUT_TOKENS = 1200;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  storageAvailable: boolean;
}

export interface SpendReservationResult {
  allowed: boolean;
  reason?: "CAP_REACHED" | "STORAGE_UNAVAILABLE";
  reservedMicrodollars: number;
  currentDailyMicrodollars: number;
}

export interface RedisLike {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<number>;
  incrby(key: string, increment: number): Promise<number>;
  get<T = string>(key: string): Promise<T | null>;
  eval<T = unknown>(
    script: string,
    keys: string[],
    args: (string | number)[]
  ): Promise<T>;
}

let cachedRedis: RedisLike | null = null;

export function getRedisClient(): RedisLike | null {
  if (cachedRedis) return cachedRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  cachedRedis = new Redis({ url, token }) as unknown as RedisLike;
  return cachedRedis;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function checkRateLimit(
  routeKey: string,
  ip: string,
  limit: number,
  windowSeconds: number,
  redisClient: RedisLike | null = getRedisClient()
): Promise<RateLimitResult> {
  if (!redisClient) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      storageAvailable: false,
    };
  }

  try {
    const key = `rl:${routeKey}:${ip}`;
    const count = await redisClient.incr(key);
    if (count === 1) {
      await redisClient.expire(key, windowSeconds);
    }
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      limit,
      storageAvailable: true,
    };
  } catch {
    return {
      allowed: false,
      remaining: 0,
      limit,
      storageAvailable: false,
    };
  }
}

/**
 * Worst-case estimated cost for one Gemini 2.5 Flash intake request:
 * ~1500 prompt tokens @ $0.30/1M + 1200 max output tokens @ $2.50/1M
 * = $0.00045 + $0.00300 = $0.00345 -> conservatively rounded up to $0.005 (5,000 micro-dollars).
 */
export function estimateWorstCaseMicrodollars(
  inputChars: number,
  maxOutputTokens: number = MAX_GEMINI_OUTPUT_TOKENS
): number {
  const estimatedInputTokens = Math.ceil(inputChars / 3) + 700; // prompt + schema overhead
  const inputCost = (estimatedInputTokens * 0.3) / 1_000_000;
  const outputCost = (maxOutputTokens * 2.5) / 1_000_000;
  const totalUsd = Math.max(0.005, (inputCost + outputCost) * 1.25);
  return Math.ceil(totalUsd * 1_000_000);
}

export function calculateActualGeminiMicrodollars(
  promptTokens: number,
  outputTokens: number
): number {
  const inputUsd = (Math.max(0, promptTokens) * 0.3) / 1_000_000;
  const outputUsd = (Math.max(0, outputTokens) * 2.5) / 1_000_000;
  return Math.ceil((inputUsd + outputUsd) * 1_000_000);
}

function getTodayKey(): string {
  const dateStr = new Date().toISOString().slice(0, 10);
  return `ai:spend:${dateStr}`;
}

const ATOMIC_RESERVE_LUA = `
local current = tonumber(redis.call("GET", KEYS[1]) or "0")
local reserve = tonumber(ARGV[1])
local cap = tonumber(ARGV[2])
local ttl = tonumber(ARGV[3])
if current + reserve > cap then
  return {0, current}
end
local updated = redis.call("INCRBY", KEYS[1], reserve)
if current == 0 then
  redis.call("EXPIRE", KEYS[1], ttl)
end
return {1, updated}
`;

/**
 * Atomically reserves worst-case request cost before calling Gemini.
 * Fails closed if Redis is unavailable so unbudgeted spend cannot occur.
 */
export async function reserveDailySpend(
  reserveMicrodollars: number,
  redisClient: RedisLike | null = getRedisClient()
): Promise<SpendReservationResult> {
  if (!redisClient) {
    return {
      allowed: false,
      reason: "STORAGE_UNAVAILABLE",
      reservedMicrodollars: 0,
      currentDailyMicrodollars: 0,
    };
  }

  try {
    const key = getTodayKey();
    const res = await redisClient.eval<[number, number]>(
      ATOMIC_RESERVE_LUA,
      [key],
      [reserveMicrodollars, DAILY_SPEND_CAP_MICRODOLLARS, 172800]
    );
    const allowed = Number(res?.[0]) === 1;
    const current = Number(res?.[1] ?? 0);
    return {
      allowed,
      reason: allowed ? undefined : "CAP_REACHED",
      reservedMicrodollars: allowed ? reserveMicrodollars : 0,
      currentDailyMicrodollars: current,
    };
  } catch {
    return {
      allowed: false,
      reason: "STORAGE_UNAVAILABLE",
      reservedMicrodollars: 0,
      currentDailyMicrodollars: 0,
    };
  }
}

export async function reconcileDailySpend(
  reservedMicrodollars: number,
  actualMicrodollars: number,
  redisClient: RedisLike | null = getRedisClient()
): Promise<void> {
  if (!redisClient || reservedMicrodollars <= 0) return;
  const delta = actualMicrodollars - reservedMicrodollars;
  if (delta === 0) return;
  try {
    await redisClient.incrby(getTodayKey(), delta);
  } catch {
    // Best-effort reconciliation; reservation already bounded worst-case spend
  }
}
