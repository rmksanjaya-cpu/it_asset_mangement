import { env } from "../env";

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitRecord>();

// Periodic garbage collection of expired buckets (runs every 5 minutes)
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitMap.entries()) {
      if (now > record.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref?.();
}

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number; // duration in milliseconds
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetTime: number;
  retryAfterSeconds?: number;
}

export const RATE_LIMIT_TIERS = {
  AUTH: { limit: 5, windowMs: 60 * 1000 }, // 5 attempts / min
  UPLOAD: { limit: 15, windowMs: 60 * 1000 }, // 15 uploads / min
  MUTATIVE: { limit: 60, windowMs: 60 * 1000 }, // 60 mutative requests / min
  GENERAL: { limit: 180, windowMs: 60 * 1000 }, // 180 reads / min
};

/**
 * Checks and increments rate limit counter for a given client key.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions = RATE_LIMIT_TIERS.GENERAL
): RateLimitResult {
  if (!env.RATE_LIMIT_ENABLED) {
    return {
      success: true,
      limit: 9999,
      remaining: 9999,
      resetTime: Date.now() + 60000,
    };
  }

  const limit = options.limit ?? 60;
  const windowMs = options.windowMs ?? 60000;
  const now = Date.now();

  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    // New window
    const newRecord: RateLimitRecord = {
      count: 1,
      resetTime: now + windowMs,
    };
    rateLimitMap.set(key, newRecord);
    return {
      success: true,
      limit,
      remaining: limit - 1,
      resetTime: newRecord.resetTime,
    };
  }

  if (record.count >= limit) {
    const retryAfterSeconds = Math.ceil((record.resetTime - now) / 1000);
    return {
      success: false,
      limit,
      remaining: 0,
      resetTime: record.resetTime,
      retryAfterSeconds,
    };
  }

  record.count += 1;
  return {
    success: true,
    limit,
    remaining: limit - record.count,
    resetTime: record.resetTime,
  };
}
