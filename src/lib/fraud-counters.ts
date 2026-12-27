/**
 * Shared failed-attempt counters for the automated fraud rules.
 *
 * The middleware (edge) and the server actions (node) cannot share memory, so
 * failures are recorded as rows in the `ip_attempt` table over the Neon HTTP
 * client — the same transport the ban middleware already uses. Only failures
 * are recorded: successful checkouts and successful sign-ins never touch this
 * table, so a busy legitimate customer can never trip the abuse rules.
 *
 * Both functions fail open: if Neon is unreachable, fraud enforcement is
 * degraded for that request but the store keeps working.
 */

import { neon } from '@neondatabase/serverless';

export type AttemptKind = 'checkout_failed' | 'login_failed';

/* Longest window any rule reads (10 minutes); anything older is dead weight. */
const RETENTION_MS = 3_600_000;

function sql() {
  return neon(process.env.DATABASE_URL!);
}

/** Records one failed attempt from an IP. Never throws into the caller's flow. */
export async function recordFailedAttempt(ip: string | null | undefined, kind: AttemptKind): Promise<void> {
  if (!ip || !process.env.DATABASE_URL) return;
  try {
    const db = sql();
    await db`insert into ip_attempt (id, ip, kind) values (${crypto.randomUUID()}, ${ip}, ${kind})`;
    if (Math.random() < 0.05) {
      await db`delete from ip_attempt where created_at < now() - (${RETENTION_MS} * interval '1 millisecond')`;
    }
  } catch (error) {
    console.error('[fraud] failed to record', kind, 'attempt for', ip, error);
  }
}

/** Counts the failed attempts an IP has logged inside the sliding window. */
export async function countRecentFailures(ip: string, kind: AttemptKind, windowMs: number): Promise<number> {
  if (!process.env.DATABASE_URL) return 0;
  try {
    const db = sql();
    const rows = await db`
      select count(*)::int as n
      from ip_attempt
      where ip = ${ip} and kind = ${kind} and created_at > now() - (${windowMs} * interval '1 millisecond')
    `;
    return rows[0]?.n ?? 0;
  } catch (error) {
    console.error('[fraud] failed to count', kind, 'attempts for', ip, error);
    return 0;
  }
}
