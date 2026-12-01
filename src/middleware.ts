import { NextRequest, NextResponse } from 'next/server';

/**
 * Lightweight in-process rate limiter using a sliding window counter.
 *
 * This runs in the Next.js Edge Runtime — no external dependency needed.
 * For production at very high scale, swap this for Upstash Redis rate limiting.
 *
 * Limits:
 *  - /api/auth        → 10 requests per minute per IP (login brute-force protection)
 *  - /api/newsletter  → 5 requests per minute per IP (spam protection)
 *  - /api/cloudinary  → 10 requests per minute per IP (upload abuse protection)
 *  - All other /api   → 120 requests per minute per IP (general API)
 */

interface WindowEntry {
  count: number;
  windowStart: number;
}

// In-memory store — shared within a single Edge worker instance.
// Automatically garbage-collected when the worker is recycled.
const store = new Map<string, WindowEntry>();

const WINDOW_MS = 60_000; // 1 minute

const LIMITS: { pattern: RegExp; max: number }[] = [
  { pattern: /^\/api\/auth/,        max: 10  },
  { pattern: /^\/api\/newsletter/,  max: 5   },
  { pattern: /^\/api\/cloudinary/,  max: 10  },
  { pattern: /^\/api\//,            max: 120 },
];

function getLimit(pathname: string): number {
  for (const { pattern, max } of LIMITS) {
    if (pattern.test(pathname)) return max;
  }
  return 120;
}

function getClientIp(req: NextRequest): string {
  // On Vercel, x-vercel-forwarded-for is set by infrastructure — cannot be spoofed by clients
  // Fall back to x-forwarded-for only as a secondary option
  return (
    req.headers.get('x-vercel-forwarded-for') ||
    (req as any).ip ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

function isRateLimited(key: string, maxRequests: number): boolean {
  const now   = Date.now();
  const entry = store.get(key);

  if (!entry || now - entry.windowStart > WINDOW_MS) {
    // New window
    store.set(key, { count: 1, windowStart: now });
    return false;
  }

  entry.count++;
  if (entry.count > maxRequests) return true;

  store.set(key, entry);
  return false;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only rate-limit API routes
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // Webhook must never be rate-limited — Flutterwave retries are legitimate
  if (pathname.startsWith('/api/webhook')) {
    return NextResponse.next();
  }

  const ip    = getClientIp(req);
  const max   = getLimit(pathname);
  const key   = `${ip}:${pathname}`;

  if (isRateLimited(key, max)) {
    return new NextResponse(
      JSON.stringify({ success: false, error: 'Too many requests. Please slow down.' }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After':  '60',
          'X-RateLimit-Limit': String(max),
        },
      }
    );
  }

  return NextResponse.next();
}

export const config = {
  // Run on all API routes — skips static files automatically
  matcher: '/api/:path*',
};
