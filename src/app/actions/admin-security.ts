'use server';

import { db } from '@/db';
import { analyticsEvent, bannedIp, ipAttempt } from '@/db/schema';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { and, count, eq, gte } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { logger } from '@/lib/logger';
import { order } from '@/db/schema';
import { setOrderStatus } from '@/server/orders';

type Result = { ok: boolean; message: string; id?: string };

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

/** Full-form or compressed IPv6, optionally ending in an embedded IPv4 tail. */
function isValidIpv6(ip: string): boolean {
  const value = ip.toLowerCase();
  if (!/^[0-9a-f:.]+$/.test(value)) return false;

  const firstDoubleColon = value.indexOf('::');
  if (firstDoubleColon === -1) {
    const groups = value.split(':');
    return groups.length === 8 && groups.every((group) => /^[0-9a-f]{1,4}$/.test(group));
  }
  if (firstDoubleColon !== value.lastIndexOf('::')) return false;

  const [head, tail] = value.split('::');
  const groups = [...(head ? head.split(':') : []), ...(tail ? tail.split(':') : [])];
  if (groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) {
    // A "::" must stand for at least one elided group.
    return groups.length >= 1 && groups.length <= 7;
  }
  // Allow an embedded IPv4 tail such as ::ffff:192.0.2.1.
  const allButLast = groups.slice(0, -1);
  return (
    groups.length >= 1 &&
    allButLast.every((group) => /^[0-9a-f]{1,4}$/.test(group)) &&
    IPV4.test(groups[groups.length - 1])
  );
}

function isValidIp(ip: string): boolean {
  return IPV4.test(ip) || (ip.includes(':') && isValidIpv6(ip));
}


async function requireAdminUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || session.user.role !== 'admin') return null;
  return session.user;
}

export async function banIp(ip: string, reason: string, expiresAt?: string): Promise<Result> {
  try {
    const admin = await requireAdminUser();
    if (!admin) return { ok: false, message: 'Unauthorized' };

    const cleanIp = ip.trim();
    const cleanReason = reason.trim();

    if (!isValidIp(cleanIp)) {
      return { ok: false, message: 'Enter a valid IPv4 or IPv6 address.' };
    }
    if (!cleanReason) {
      return { ok: false, message: 'Enter a reason for the ban.' };
    }

    let expiry: Date | null = null;
    if (expiresAt) {
      const parsed = new Date(expiresAt);
      if (Number.isNaN(parsed.getTime())) {
        return { ok: false, message: 'Enter a valid expiry date.' };
      }
      if (parsed.getTime() <= Date.now()) {
        return { ok: false, message: 'Expiry must be in the future.' };
      }
      expiry = parsed;
    }

    const values = {
      ip: cleanIp,
      reason: cleanReason,
      bannedBy: admin.id,
      expiresAt: expiry,
    };

    // Refresh instead of insert when the row exists, so a lapsed temporary
    // ban can be renewed without unbanning first.
    const existing = await db.select({ id: bannedIp.id }).from(bannedIp).where(eq(bannedIp.ip, cleanIp));
    let rowId: string;
    if (existing.length > 0) {
      rowId = existing[0].id;
      await db
        .update(bannedIp)
        .set({ reason: cleanReason, bannedBy: admin.id, expiresAt: expiry, createdAt: new Date() })
        .where(eq(bannedIp.ip, cleanIp));
    } else {
      const inserted = await db.insert(bannedIp).values(values).returning({ id: bannedIp.id });
      rowId = inserted[0].id;
    }

    revalidatePath('/admin/security');
    revalidatePath('/admin');
    return { ok: true, message: `${cleanIp} is now blocked.`, id: rowId };
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      return { ok: false, message: 'This IP is already banned.' };
    }
    logger.error({ err: error, context: 'banIp' }, 'Failed to ban IP');
    return { ok: false, message: 'Failed to ban the IP. Please try again.' };
  }
}

export async function unbanIp(id: string): Promise<Result> {
  try {
    const admin = await requireAdminUser();
    if (!admin) return { ok: false, message: 'Unauthorized' };

    await db.delete(bannedIp).where(eq(bannedIp.id, id));

    revalidatePath('/admin/security');
    revalidatePath('/admin');
    return { ok: true, message: 'Ban removed.' };
  } catch (error) {
    logger.error({ err: error, context: 'unbanIp' }, 'Failed to unban IP');
    return { ok: false, message: 'Failed to remove the ban. Please try again.' };
  }
}

/** Releases a fraud-flagged order back into the normal flow. */
export async function approveFlaggedOrder(orderId: string): Promise<Result> {
  try {
    const admin = await requireAdminUser();
    if (!admin) return { ok: false, message: 'Unauthorized' };

    const flagged = await db.query.order.findFirst({ where: eq(order.id, orderId) });
    if (flagged?.status !== 'flagged') return { ok: false, message: 'Only flagged orders can be approved here.' };

    await setOrderStatus(orderId, 'confirmed', 'Approved after fraud review');

    revalidatePath('/admin/security');
    revalidatePath('/admin/orders');
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath('/admin');
    return { ok: true, message: 'Order approved and customer notified.' };
  } catch (error) {
    logger.error({ err: error, context: 'approveFlaggedOrder' }, 'Failed to approve flagged order');
    return { ok: false, message: 'Failed to approve the order. Please try again.' };
  }
}

/** Cancels a fraud-flagged order, returning its items to stock. */
export async function cancelFlaggedOrder(orderId: string): Promise<Result> {
  try {
    const admin = await requireAdminUser();
    if (!admin) return { ok: false, message: 'Unauthorized' };

    const flagged = await db.query.order.findFirst({ where: eq(order.id, orderId) });
    if (flagged?.status !== 'flagged') return { ok: false, message: 'Only flagged orders can be cancelled here.' };

    await setOrderStatus(orderId, 'cancelled', 'Cancelled after fraud review');
    if (flagged.paymentStatus === 'paid') {
      await db.update(order).set({ paymentStatus: 'refunded' }).where(eq(order.id, orderId));
    }

    revalidatePath('/admin/security');
    revalidatePath('/admin/orders');
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath('/admin');
    return { ok: true, message: 'Order cancelled and customer notified.' };
  } catch (error) {
    logger.error({ err: error, context: 'cancelFlaggedOrder' }, 'Failed to cancel flagged order');
    return { ok: false, message: 'Failed to cancel the order. Please try again.' };
  }
}

export async function lookupIp(ip: string): Promise<{
  banned: boolean;
  banId: string | null;
  banReason: string | null;
  banExpires: string | null;
  orderCount30d: number;
  analyticsCount7d: number;
  failedAttemptCount: number;
}> {
  const zero = { banned: false, banId: null, banReason: null, banExpires: null, orderCount30d: 0, analyticsCount7d: 0, failedAttemptCount: 0 };
  try {
    const admin = await requireAdminUser();
    if (!admin) return zero;

    const now = Date.now();
    const thirty = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const seven = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [banRows, orderRows, analyticsRows, attemptRows] = await Promise.all([
      db.select().from(bannedIp).where(eq(bannedIp.ip, ip)).limit(1),
      db.select({ n: count() }).from(order).where(and(eq(order.ip, ip), gte(order.createdAt, thirty))),
      db.select({ n: count() }).from(analyticsEvent).where(and(eq(analyticsEvent.ip, ip), gte(analyticsEvent.createdAt, seven))),
      db.select({ n: count() }).from(ipAttempt).where(eq(ipAttempt.ip, ip)),
    ]);

    const ban = banRows[0] ?? null;
    return {
      banned: !!ban,
      banId: ban?.id ?? null,
      banReason: ban?.reason ?? null,
      banExpires: ban?.expiresAt?.toISOString() ?? null,
      orderCount30d: orderRows[0]?.n ?? 0,
      analyticsCount7d: analyticsRows[0]?.n ?? 0,
      failedAttemptCount: attemptRows[0]?.n ?? 0,
    };
  } catch (error) {
    logger.error({ err: error, context: 'lookupIp' }, 'Failed to look up IP');
    return zero;
  }
}
