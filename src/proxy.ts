import { NextResponse, type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { getSessionCookie } from 'better-auth/cookies';
import { rateLimiters, getClientIdentifier, getClientIp } from '@/lib/rate-limit';
import { countRecentFailures } from '@/lib/fraud-counters';
import { sendSecurityAlert } from '@/lib/security-alerts';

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

/* ─────────────── Automated threat detection ───────────────
   Rate limiting is tracked in memory with the same shape as the ban cache
   above. The checkout-abuse and credential-stuffing rules count only failed
   attempts: server code (the checkout action and the auth hook) records each
   failure as a row in `ip_attempt`, and the middleware counts those rows per
   IP inside the rule window over the Neon HTTP client. Successful checkouts
   and sign-ins are never recorded, so legitimate customers behind shared
   carrier-grade NAT cannot trip the rules. Crossing a threshold writes an
   auto-ban straight to the banned_ip table, so Simon never has to act. */

const RULES = {
  rateLimit: { max: 60, windowMs: 60_000, banMs: 3_600_000, reason: 'Auto: rate limit exceeded' },
  checkout: { max: 5, windowMs: 600_000, banMs: 86_400_000, reason: 'Auto: checkout abuse' },
  login: { max: 10, windowMs: 300_000, banMs: 86_400_000, reason: 'Auto: credential stuffing detected' },
} as const;

/* More auto-bans than this inside one rolling hour reads as an active attack
   on the store and triggers a security alert email to Simon. */
const AUTO_BAN_ATTACK_THRESHOLD = 20;
const AUTO_BAN_ATTACK_ALERT_COOLDOWN_MS = 3_600_000;

const COUNTER_MAX_ENTRIES = 10_000;
const requestHits = new Map<string, number[]>();
const autoBanTimestamps: number[] = [];
let lastAttackAlertAt = 0;

/** Records a hit and returns how many hits the key has inside its window. */
function recordHit(map: Map<string, number[]>, key: string, windowMs: number): number {
  const now = Date.now();
  if (map.size > COUNTER_MAX_ENTRIES) {
    for (const [k, hits] of map) {
      if (hits.every((t) => now - t >= windowMs)) map.delete(k);
    }
  }
  const hits = (map.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  map.set(key, hits);
  return hits.length;
}

/** Writes an auto-ban (banned_by stays null: the system issued it) and alerts on attack volume. */
async function autoBan(ip: string, reason: string, banMs: number): Promise<void> {
  const now = Date.now();
  // Enforce immediately, without waiting for the 30s ban-cache TTL to lapse.
  banCache.set(ip, { banned: true, expires: now + BAN_CACHE_TTL_MS });

  try {
    const sql = neon(process.env.DATABASE_URL!);
    // An active ban for the same reason keeps its original expiry, so a burst
    // of further hits cannot keep sliding the block forward indefinitely.
    await sql`
      insert into banned_ip (id, ip, reason, expires_at)
      values (${crypto.randomUUID()}, ${ip}, ${reason}, ${new Date(now + banMs).toISOString()})
      on conflict (ip) do update set
        reason = excluded.reason,
        expires_at = case
          when banned_ip.reason = excluded.reason and (banned_ip.expires_at is null or banned_ip.expires_at > now())
          then banned_ip.expires_at
          else excluded.expires_at
        end,
        created_at = now()
    `;
    console.warn(`[proxy] auto-banned ${ip}: ${reason}`);
  } catch (error) {
    console.error('[proxy] failed to persist auto-ban for', ip, error);
    return;
  }

  autoBanTimestamps.push(now);
  while (autoBanTimestamps.length > 0 && now - autoBanTimestamps[0] >= AUTO_BAN_ATTACK_ALERT_COOLDOWN_MS) {
    autoBanTimestamps.shift();
  }
  if (autoBanTimestamps.length > AUTO_BAN_ATTACK_THRESHOLD && now - lastAttackAlertAt >= AUTO_BAN_ATTACK_ALERT_COOLDOWN_MS) {
    lastAttackAlertAt = now;
    void sendSecurityAlert('Auto-ban surge (possible attack)', [
      `${autoBanTimestamps.length} IP addresses were banned automatically within the last hour.`,
      'This volume usually means an automated attack on the store.',
      'Review the bans in the admin Security page before lifting any of them.',
    ]);
  }
}

/** Server-action posts target the page they were submitted from. */
function isCheckoutAttempt(pathname: string, method: string): boolean {
  return method === 'POST' && pathname === '/checkout';
}

function isLoginAttempt(pathname: string, method: string): boolean {
  return method === 'POST' && pathname.startsWith('/api/auth/sign-in');
}

async function detectThreats(ip: string, pathname: string, method: string): Promise<string | null> {
  if (recordHit(requestHits, ip, RULES.rateLimit.windowMs) > RULES.rateLimit.max) {
    await autoBan(ip, RULES.rateLimit.reason, RULES.rateLimit.banMs);
    return RULES.rateLimit.reason;
  }
  // Abuse rules fire on failed attempts only; the failure rows are written by
  // the checkout action and the auth failure hook, not by this middleware.
  if (isCheckoutAttempt(pathname, method)) {
    const failures = await countRecentFailures(ip, 'checkout_failed', RULES.checkout.windowMs);
    if (failures > RULES.checkout.max) {
      await autoBan(ip, RULES.checkout.reason, RULES.checkout.banMs);
      return RULES.checkout.reason;
    }
  }
  if (isLoginAttempt(pathname, method)) {
    const failures = await countRecentFailures(ip, 'login_failed', RULES.login.windowMs);
    if (failures > RULES.login.max) {
      await autoBan(ip, RULES.login.reason, RULES.login.banMs);
      return RULES.login.reason;
    }
  }
  return null;
}

/**
 * Optimistic gate for signed-in areas: no session cookie → send to login.
 * Pages still verify the session (and the admin role) on the server.
 * Also applies rate limiting to API routes, blocks banned IPs site-wide, and
 * auto-bans IPs that trip the threat rules above.
 */
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // IP ban enforcement and automated threat detection. Skipped for static
  // assets and when no database is configured (local development without
  // DATABASE_URL). Requests that carry a session cookie and target the admin
  // area are exempt so an admin behind a banned shared IP (office NAT, CGNAT)
  // can still reach /admin/security and lift the ban; the admin pages verify
  // the session and role on the server regardless. Admin traffic also stays
  // out of the threat counters so Simon's own dashboard activity can never
  // auto-ban the store's IP.
  if (
    !STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    !pathname.startsWith('/admin') &&
    process.env.DATABASE_URL
  ) {
    const ip = getClientIp(request);
    if (ip) {
      const reason = await detectThreats(ip, pathname, request.method);
      if (reason) {
        return new Response(BAN_MESSAGE, {
          status: 403,
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      }
      if (await isIpBanned(ip)) {
        return new Response(BAN_MESSAGE, {
          status: 403,
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      }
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
