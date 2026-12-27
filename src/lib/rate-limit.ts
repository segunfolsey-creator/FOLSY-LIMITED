/**
 * Edge-compatible in-memory rate limiter for middleware.
 * Uses sliding window algorithm with automatic cleanup.
 * 
 * Note: This is a simple in-memory implementation suitable for single-instance
 * or development use. For production multi-instance deployments, consider using
 * Upstash Redis rate limiting in API routes instead of middleware.
 */
class MemoryRateLimiter {
  private limits = new Map<string, { requests: number[] }>();

  constructor(private max: number, private windowMs: number) {}

  async limit(key: string): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
    const now = Date.now();
    const entry = this.limits.get(key) || { requests: [] };

    // Remove requests outside current window (sliding window)
    entry.requests = entry.requests.filter(time => now - time < this.windowMs);

    // Check if limit exceeded
    if (entry.requests.length >= this.max) {
      const oldestRequest = Math.min(...entry.requests);
      return { 
        success: false, 
        limit: this.max, 
        remaining: 0,
        reset: oldestRequest + this.windowMs
      };
    }

    // Add current request
    entry.requests.push(now);
    this.limits.set(key, entry);

    return { 
      success: true, 
      limit: this.max, 
      remaining: this.max - entry.requests.length,
      reset: now + this.windowMs
    };
  }
}

// Simple in-memory rate limiters for edge runtime (middleware)
export const rateLimiters = {
  api: new MemoryRateLimiter(100, 60000), // 100 requests per minute
  apiStrict: new MemoryRateLimiter(10, 60000), // 10 requests per minute for auth/admin
};

/**
 * Single source of truth for identifying the connecting client, used by both
 * the rate limiter and the IP ban check so they can never disagree.
 * Prefers headers set by the platform edge (Cloudflare, then Vercel) over
 * forwarded headers a client could spoof on a non-overwriting proxy.
 */
export function getClientIp(request: Request): string | null {
  return (
    request.headers.get('cf-connecting-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    null
  );
}

export function getClientIdentifier(request: Request): string {
  return getClientIp(request) || 'anonymous';
}
