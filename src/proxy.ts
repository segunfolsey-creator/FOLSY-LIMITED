import { NextResponse, type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { getSessionCookie } from 'better-auth/cookies';
import { rateLimiters, getClientIdentifier, getClientIp } from '@/lib/rate-limit';

const BAN_MESSAGE =
  'Access denied. Your IP has been blocked. Contact support@folsylimited.com if you believe this is an error.';

const STATIC_PREFIXES = ['/_next/static', '/_next/image', '/favicon'];

/* Short-lived cache of ban lookups (positive and negative) so a page load with
   prefetches and RSC requests does not pay one Neon round trip per request.
   Bans and unbans propagate within this TTL. */
const BAN_CACHE_TTL_MS = 30_000;
/* After a failed lookup, skip the database briefly instead of hammering Neon
   on every request while it is degraded. */
const BAN_DB_UNAVAILABLE_TTL_MS = 10_000;
const BAN_CACHE_MAX_ENTRIES = 10_000;

const banCache = new Map<string, { banned: boolean; expires: number }>();
let banCheckUnavailableUntil = 0;

function pruneBanCache(now: number) {
  if (banCache.size <= BAN_CACHE_MAX_ENTRIES) return;
  for (const [ip, entry] of banCache) {
    if (entry.expires <= now) banCache.delete(ip);
  }
}

/**
 * Single indexed lookup against the banned_ip table over the Neon HTTP
 * client. Uses `neon()` directly (not `@/db`) so the check never touches the
 * local PGlite database. Fails open if Neon is unreachable, but caches the
 * outage window so the failure is logged once instead of per request.
 */
async function isIpBanned(ip: string): Promise<boolean> {
  const now = Date.now();
  const cached = banCache.get(ip);
  if (cached) {
    if (cached.expires > now) return cached.banned;
    banCache.delete(ip);
  }
  if (now < banCheckUnavailableUntil) return false;

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`select 1 from banned_ip where ip = ${ip} and (expires_at is null or expires_at > now()) limit 1`;
    const banned = rows.length > 0;
    banCache.set(ip, { banned, expires: now + BAN_CACHE_TTL_MS });
    pruneBanCache(now);
    return banned;
  } catch (error) {
    banCheckUnavailableUntil = now + BAN_DB_UNAVAILABLE_TTL_MS;
    console.error('[proxy] IP ban check failed; ban enforcement is degraded:', error);
    return false;
  }
}


/**
 * Optimistic gate for signed-in areas: no session cookie → send to login.
 * Pages still verify the session (and the admin role) on the server.
 * Also applies rate limiting to API routes and blocks banned IPs site-wide.
 */
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // IP ban enforcement. Skipped for static assets and when no database is
  // configured (local development without DATABASE_URL). Requests that carry
  // a session cookie and target the admin area are exempt so an admin behind
  // a banned shared IP (office NAT, CGNAT) can still reach /admin/security
  // and lift the ban; the admin pages verify the session and role on the
  // server regardless.
  if (
    !STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    !(pathname.startsWith('/admin') && getSessionCookie(request)) &&
    process.env.DATABASE_URL
  ) {
    const ip = getClientIp(request);
    if (ip && (await isIpBanned(ip))) {
      return new Response(BAN_MESSAGE, {
        status: 403,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
  }

  // Admin route protection
  if (pathname.startsWith('/admin')) {
    if (!getSessionCookie(request)) {
      const url = new URL('/login', request.url);
      url.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
  }

  // Account route protection
  if (pathname.startsWith('/account')) {
    if (!getSessionCookie(request)) {
      const url = new URL('/login', request.url);
      url.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }
  }

  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const strictPaths = ['/api/auth', '/api/admin', '/api/webhooks', '/api/tracking/search'];
    const isStrict = strictPaths.some(path => pathname.startsWith(path));
    const limiter = isStrict ? rateLimiters.apiStrict : rateLimiters.api;

    if (limiter) {
      const identifier = getClientIdentifier(request);
      const { success, limit, remaining, reset } = await limiter.limit(identifier);

      const response = success
        ? NextResponse.next()
        : NextResponse.json(
            { error: 'Too many requests. Please try again later.' },
            { status: 429 }
          );

      response.headers.set('X-RateLimit-Limit', limit.toString());
      response.headers.set('X-RateLimit-Remaining', remaining.toString());
      response.headers.set('X-RateLimit-Reset', reset.toString());

      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  // Every route except static assets, so banned IPs are blocked across the
  // whole store while CSS, JS, and optimized images keep loading.
  matcher: ['/((?!_next/static|_next/image|favicon).*)'],
};
