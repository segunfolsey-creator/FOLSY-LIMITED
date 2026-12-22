import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { logger } from './logger';

/**
 * In-memory fallback rate limiter for when Redis is unavailable.
 * Uses sliding window algorithm with automatic cleanup of expired entries.
 * Not recommended for multi-instance production deployments.
 */
class MemoryRateLimiter {
  private limits = new Map<string, { count: number; reset: number; requests: number[] }>();
  private cleanupInterval: NodeJS.Timeout;

  constructor(private max: number, private windowMs: number) {
    // Cleanup expired entries every minute
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
  }

  async limit(key: string): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
    const now = Date.now();
    const entry = this.limits.get(key);

    // Sliding window implementation
    if (!entry) {
      this.limits.set(key, { 
        count: 1, 
        reset: now + this.windowMs,
        requests: [now]
      });
      return { success: true, limit: this.max, remaining: this.max - 1, reset: now + this.windowMs };
    }

    // Remove requests outside current window
    entry.requests = entry.requests.filter(time => now - time < this.windowMs);
    entry.count = entry.requests.length;

    if (entry.count >= this.max) {
      return { 
        success: false, 
        limit: this.max, 
        remaining: 0,
        reset: Math.min(...entry.requests) + this.windowMs
      };
    }

    entry.requests.push(now);
    entry.count++;
    entry.reset = now + this.windowMs;

    return { 
      success: true, 
      limit: this.max, 
      remaining: this.max - entry.count,
      reset: entry.reset
    };
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.limits.entries()) {
      if (now > entry.reset) {
        this.limits.delete(key);
      }
    }
  }

  destroy() {
    clearInterval(this.cleanupInterval);
  }
}

// Fallback to memory-based rate limiting if Redis not configured
const redis = process.env.UPSTASH_REDIS_REST_URL
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : undefined;

// Log warning if Redis not configured
if (!redis && process.env.NODE_ENV === 'production') {
  logger.warn('Redis not configured - using in-memory rate limiting. Not recommended for multi-instance production deployments.');
}

export const rateLimiters = {
  api: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(100, '1 m'),
        analytics: true,
      })
    : new MemoryRateLimiter(100, 60000),
  
  apiStrict: redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, '1 m'),
        analytics: true,
      })
    : new MemoryRateLimiter(10, 60000),
};

export function getClientIdentifier(request: Request): string {
  // Try to get real IP from various headers (Vercel, Cloudflare, etc.)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  
  return cfConnectingIp || realIp || forwarded?.split(',')[0] || 'anonymous';
}
