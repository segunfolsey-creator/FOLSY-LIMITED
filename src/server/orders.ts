import 'server-only';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { order, orderEvent, product, productVariant, type OrderStatus } from '@/db/schema';
import { siteConfig } from '@/lib/config';
import { orderConfirmationEmail, orderStatusEmail, sendEmail } from '@/lib/email';
import { ORDER_STATUS_LABEL } from '@/lib/pricing';
import { getSession } from '@/lib/session';

export function orderUrl(o: { number: string; accessToken: string }) {
  return `${siteConfig.url}/order/${o.number}?t=${o.accessToken}`;
}

export async function getOrderWithItems(number: string) {
  return db.query.order.findFirst({
    where: eq(order.number, number),
    with: { items: true, events: { orderBy: [asc(orderEvent.createdAt)] } },
  });
}

/** Returns the order if the viewer owns it, holds its access token, or is an admin. */
export async function getOrderForViewer(number: string, token?: string) {
  const o = await getOrderWithItems(number);
  if (!o) return null;
  if (token && token === o.accessToken) return o;
  const session = await getSession();
  if (session && (session.user.id === o.userId || session.user.role === 'admin')) return o;
  return null;
}

export async function sendConfirmation(orderId: string) {
  const o = await db.query.order.findFirst({ where: eq(order.id, orderId), with: { items: true } });
  if (!o) return;
  await sendEmail(
    orderConfirmationEmail({
      to: o.email,
      number: o.number,
      url: orderUrl(o),
      total: o.total,
      paymentMethod: o.paymentMethod,
      items: o.items,
    }),
  );
}

/** Idempotently marks an online-paid order as paid and confirmed.
 *  Fraud-flagged orders stay flagged: the payment is recorded (and can be
 *  refunded) but the status only leaves review through Simon's approval, so
 *  paying cannot bypass the fraud gate. */
export async function markOrderPaid(orderNumber: string, reference: string, amount: number) {
  const o = await db.query.order.findFirst({ where: eq(order.number, orderNumber) });
  if (!o) return { ok: false as const, reason: 'not_found' };
  if (o.paymentStatus === 'paid') return { ok: true as const, order: o };
  if (amount < o.total) return { ok: false as const, reason: 'amount_mismatch' };

  if (o.status === 'flagged') {
    await db.transaction(async (tx) => {
      await tx
        .update(order)
        .set({ paymentStatus: 'paid', paymentReference: reference })
        .where(and(eq(order.id, o.id), eq(order.paymentStatus, 'unpaid')));
      await tx.insert(orderEvent).values({
        orderId: o.id,
        status: 'flagged',
        note: 'Payment received — order still awaiting fraud review',
      });
    });
    return { ok: true as const, order: o };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(order)
      .set({ paymentStatus: 'paid', paymentReference: reference, status: 'confirmed' })
      .where(and(eq(order.id, o.id), eq(order.paymentStatus, 'unpaid')));
    await tx.insert(orderEvent).values({ orderId: o.id, status: 'confirmed', note: 'Payment received' });
  });
  await sendConfirmation(o.id);
  return { ok: true as const, order: o };
}

/** Cancels an order and returns its items to stock. */
export async function cancelOrder(orderId: string, note: string, nextPaymentStatus?: 'failed' | 'refunded') {
  const o = await db.query.order.findFirst({ where: eq(order.id, orderId), with: { items: true } });
  if (!o || o.status === 'cancelled' || o.status === 'refunded') return;
  await db.transaction(async (tx) => {
    for (const it of o.items) {
      if (it.variantId)
        await tx
          .update(productVariant)
          .set({ stock: sql`${productVariant.stock} + ${it.quantity}` })
          .where(eq(productVariant.id, it.variantId));
      if (it.productId)
        await tx
          .update(product)
          .set({ soldCount: sql`GREATEST(${product.soldCount} - ${it.quantity}, 0)` })
          .where(eq(product.id, it.productId));
    }
    await tx
      .update(order)
      .set({ status: 'cancelled', ...(nextPaymentStatus ? { paymentStatus: nextPaymentStatus } : {}) })
      .where(eq(order.id, o.id));
    await tx.insert(orderEvent).values({ orderId: o.id, status: 'cancelled', note });
  });
}

export async function setOrderStatus(orderId: string, status: OrderStatus, note?: string) {
  const o = await db.query.order.findFirst({ where: eq(order.id, orderId) });
  if (!o || o.status === status) return;
  if (status === 'cancelled') {
    await cancelOrder(orderId, note || 'Cancelled by the store');
  } else {
    await db.transaction(async (tx) => {
      await tx
        .update(order)
        .set({
          status,
          ...(status === 'delivered' && o.paymentMethod === 'pay_on_delivery' ? { paymentStatus: 'paid' as const } : {}),
          ...(status === 'refunded' ? { paymentStatus: 'refunded' as const } : {}),
        })
        .where(eq(order.id, orderId));
      await tx.insert(orderEvent).values({ orderId, status, note: note || null });
    });
  }
  await sendEmail(orderStatusEmail(o.email, o.number, ORDER_STATUS_LABEL[status], orderUrl(o)));
}


/** Cancels online-payment orders left unpaid for more than 24 hours and releases their stock.
 *  Unpaid fraud-flagged orders expire the same way, so a held review never
 *  reserves stock forever; flagged orders that were paid stay in review. */
export async function expireStaleOrders() {
  const stale = await db
    .select({ id: order.id })
    .from(order)
    .where(
      and(
        inArray(order.status, ['pending_payment', 'flagged']),
        eq(order.paymentStatus, 'unpaid'),
        sql`${order.createdAt} < now() - interval '24 hours'`,
      ),
    )
    .limit(50);
  for (const o of stale) await cancelOrder(o.id, 'Payment not received within 24 hours', 'failed');
}
