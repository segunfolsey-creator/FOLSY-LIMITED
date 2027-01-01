'use server';

import { and, eq, gte, ne, sql } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { address, analyticsEvent, cart, cartItem, coupon, order, orderEvent, orderItem, product, productVariant, user } from '@/db/schema';
import { features, siteConfig } from '@/lib/config';
import { ipFromHeaderList, scoreFraud, type FraudResult } from '@/lib/fraud';
import { recordFailedAttempt } from '@/lib/fraud-counters';
import { formatNaira } from '@/lib/format';
import { createPaymentLink, refundTransaction } from '@/lib/flutterwave';
import { orderTotals } from '@/lib/pricing';
import { sendSecurityAlert } from '@/lib/security-alerts';
import { getSession } from '@/lib/session';
import { deliveryFee, NIGERIAN_STATES } from '@/lib/shipping';
import { buildCartView, getCartId } from '@/server/cart';
import { cancelOrder, sendConfirmation } from '@/server/orders';
import { captureEvent } from '@/lib/posthog';

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ''))
  .refine((v) => /^(\+?234|0)[789][01]\d{8}$/.test(v), 'Enter a Nigerian mobile number, e.g. 0803 123 4567.');

const schema = z
  .object({
    email: z.email('Enter a valid email address.').transform((v) => v.toLowerCase()),
    fullName: z.string().trim().min(2, 'Enter the recipient’s full name.').max(80),
    phone,
    line1: z.string().trim().min(4, 'Enter a street address.').max(160),
    line2: z.string().trim().max(160).optional(),
    city: z.string().trim().min(2, 'Enter a city or area.').max(60),
    state: z.enum(NIGERIAN_STATES, { message: 'Choose a state.' }),
    deliveryMethod: z.enum(['doorstep', 'dropoff', 'pickup']),
    deliveryDistance: z.string().optional(),
    paymentMethod: z.enum(['pay_on_delivery', 'flutterwave']),
    note: z.string().trim().max(500).optional(),
    saveAddress: z.boolean(),
  })
  .refine((d) => d.paymentMethod !== 'flutterwave' || features.flutterwave, {
    path: ['paymentMethod'],
    message: 'Online payment isn’t available right now. Choose Pay on delivery.',
  });

export type CheckoutState = { error?: string; fieldErrors?: Record<string, string> } | null;

function newOrderNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(7));
  return 'FL-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const session = await getSession();
  const requestIp = ipFromHeaderList(await headers());
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = schema.safeParse({
    ...raw,
    email: session?.user.email ?? raw.email,
    line2: raw.line2 || undefined,
    note: raw.note || undefined,
    saveAddress: raw.saveAddress === 'on',
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return checkoutFailed(requestIp, 'Some details need attention.', fieldErrors);
  }
  const d = parsed.data;

  const cartId = await getCartId(false);
  if (!cartId) return checkoutFailed(requestIp, 'Your bag is empty.');
  const view = await buildCartView(cartId);
  const lines = view.items.filter((l) => l.stock > 0);
  if (!lines.length) return checkoutFailed(requestIp, 'The items in your bag are no longer available.');
  const short = lines.find((l) => l.quantity > l.stock);
  if (short) {
    return checkoutFailed(requestIp, `Only ${short.stock} of ${short.name} (${short.size}) left. Update your bag and try again.`);
  }

  const totals = orderTotals({
    subtotal: view.subtotal,
    discount: view.coupon?.discount ?? 0,
    deliveryFee: deliveryFee(d.deliveryMethod, parseFloat(d.deliveryDistance || '0')),
  });

  const shippingAddress = { fullName: d.fullName, phone: d.phone, line1: d.line1, line2: d.line2 ?? null, city: d.city, state: d.state };
  let created: { id: string; number: string; accessToken: string };

  try {
    created = await db.transaction(async (tx) => {
      // Reserve stock atomically; abort if anything sold out in the meantime.
      for (const l of lines) {
        const updated = await tx
          .update(productVariant)
          .set({ stock: sql`${productVariant.stock} - ${l.quantity}` })
          .where(and(eq(productVariant.id, l.variantId), gte(productVariant.stock, l.quantity)))
          .returning({ id: productVariant.id });
        if (!updated.length) throw new Error(`STOCK:${l.name} (${l.size})`);
        await tx
          .update(product)
          .set({ soldCount: sql`${product.soldCount} + ${l.quantity}` })
          .where(eq(product.id, l.productId));
      }

      const [o] = await tx
        .insert(order)
        .values({
          number: newOrderNumber(),
          userId: session?.user.id ?? null,
          email: d.email,
          status: d.paymentMethod === 'pay_on_delivery' ? 'confirmed' : 'pending_payment',
          paymentMethod: d.paymentMethod,
          deliveryMethod: d.deliveryMethod,
          shippingAddress,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingFee: totals.shipping,
          total: totals.total,
          couponCode: view.coupon?.code ?? null,
          note: d.note ?? null,
          ip: requestIp,
        })
        .returning({ id: order.id, number: order.number, accessToken: order.accessToken });

      await tx.insert(orderItem).values(
        lines.map((l) => ({
          orderId: o.id,
          productId: l.productId,
          variantId: l.variantId,
          name: l.name,
          slug: l.slug,
          image: l.image,
          size: l.size,
          color: l.color,
          unitPrice: l.unitPrice,
          quantity: l.quantity,
        })),
      );
      await tx.insert(orderEvent).values({
        orderId: o.id,
        status: d.paymentMethod === 'pay_on_delivery' ? 'confirmed' : 'pending_payment',
        note: d.paymentMethod === 'pay_on_delivery' ? 'Order placed — pay on delivery' : 'Order placed — awaiting payment',
      });

      if (view.coupon) {
        await tx.update(coupon).set({ redemptions: sql`${coupon.redemptions} + 1` }).where(eq(coupon.code, view.coupon.code));
      }

      // Empty the bag (keep "saved for later" items) and clear the code.
      await tx.delete(cartItem).where(and(eq(cartItem.cartId, cartId), eq(cartItem.savedForLater, false)));
      await tx.update(cart).set({ couponCode: null }).where(eq(cart.id, cartId));

      if (session && d.saveAddress) {
        const [{ n }] = await tx.select({ n: sql<number>`COUNT(*)::int` }).from(address).where(eq(address.userId, session.user.id));
        await tx.insert(address).values({ userId: session.user.id, ...shippingAddress, line2: d.line2 ?? null, isDefault: n === 0 });
      }
      return o;
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('STOCK:')) {
      return checkoutFailed(requestIp, `${msg.slice(6)} just sold out. We’ve updated your bag — please review it.`);
    }
    console.error('[checkout] order failed', err);
    return checkoutFailed(requestIp, 'We couldn’t place your order. Nothing has been charged — please try again.');
  }

  // Fire-and-forget order_placed analytics
  try {
    await db.insert(analyticsEvent).values({
      eventType: 'order_placed',
      orderId: created.id,
      userId: session?.user.id ?? null,
      sessionId: crypto.randomUUID(),
      metadata: { total: totals.total },
    });
  } catch { /* analytics must not affect order flow */ }

  // PostHog order_placed event
  void captureEvent(session?.user.id ?? created.id, 'order_placed', {
    order_total: totals.total,
    items_count: lines.reduce((s, l) => s + l.quantity, 0),
  }).catch(() => {});

  // Fraud scoring: gather the order-history context, score, and persist the
  // result. Any failure here must never block a legitimate order.
  let fraud: FraudResult | null = null;
  try {
    const prior = await db
      .select({ state: sql<string | null>`${order.shippingAddress} ->> 'state'` })
      .from(order)
      .where(and(eq(order.email, d.email), ne(order.id, created.id)))
      .limit(50);
    const [ipOrders] = await db
      .select({ n: sql<number>`COUNT(*)::int` })
      .from(order)
      .where(
        and(
          requestIp ? eq(order.ip, requestIp) : sql`false`,
          ne(order.id, created.id),
          sql`${order.createdAt} > now() - interval '24 hours'`,
        ),
      );
    const account = await db
      .select({ createdAt: user.createdAt })
      .from(user)
      .where(eq(user.email, d.email))
      .limit(1);

    fraud = scoreFraud({
      email: d.email,
      total: totals.total,
      phone: d.phone,
      shippingLine1: d.line1,
      shippingState: d.state,
      ip: requestIp,
      accountCreatedAt: account[0]?.createdAt ?? null,
      priorOrderCount: prior.length,
      priorStates: [...new Set(prior.map((p) => p.state).filter((s): s is string => Boolean(s)))],
      ipOrdersLast24h: ipOrders?.n ?? 0,
    });
    await db.update(order).set({ fraudScore: fraud.score }).where(eq(order.id, created.id));
  } catch (err) {
    fraud = null;
    console.error('[checkout] fraud scoring failed; order proceeds as normal', err);
  }

  // Medium risk: hold the order for Simon's review instead of confirming it.
  if (fraud?.level === 'medium') {
    await db.update(order).set({ status: 'flagged' }).where(eq(order.id, created.id));
    await db.insert(orderEvent).values({
      orderId: created.id,
      status: 'flagged',
      note: `Order flagged for fraud review — score: ${fraud.score}`,
    });
    redirect(`/order/${created.number}?t=${created.accessToken}&placed=1`);
  }

  // High risk: cancel immediately, refund anything already captured, alert Simon.
  if (fraud?.level === 'high') {
    const placedOrder = await db.query.order.findFirst({ where: eq(order.id, created.id) });
    const paid = placedOrder?.paymentStatus === 'paid';
    await cancelOrder(created.id, `Cancelled automatically — fraud score: ${fraud.score}`, paid ? 'refunded' : undefined);
    if (paid && placedOrder?.paymentReference) {
      void refundTransaction(placedOrder.paymentReference).catch((err) => console.error('[checkout] refund failed', err));
    }
    await sendSecurityAlert('High-risk order cancelled', [
      `Order ${created.number} was cancelled automatically by fraud scoring.`,
      `Customer email: ${d.email}`,
      `Order total: ${formatNaira(totals.total)}`,
      `Client IP: ${requestIp ?? 'unknown'}`,
      `Fraud score: ${fraud.score}/100`,
      `Risk signals: ${fraud.reasons.join('; ') || 'none recorded'}`,
      'Review the customer in the admin Orders page before accepting any retry.',
    ]);
    return checkoutFailed(requestIp, 'We couldn’t complete this order. If you believe this is a mistake, please contact support@folsylimited.com.');
  }

  if (d.paymentMethod === 'flutterwave') {    let link: string;
    try {
      link = await createPaymentLink({
        txRef: created.number,
        amount: totals.total,
        redirectUrl: `${siteConfig.url}/api/payments/flutterwave/callback`,
        customer: { email: d.email, name: d.fullName, phone: d.phone },
        title: siteConfig.name,
      });
    } catch (err) {
      console.error('[checkout] payment link failed', err);
      await recordFailedAttempt(requestIp, 'checkout_failed');
      redirect(`/order/${created.number}?t=${created.accessToken}&payment=retry`);
    }
    redirect(link);
  }

  await sendConfirmation(created.id);
  redirect(`/order/${created.number}?t=${created.accessToken}&placed=1`);
}

/** Reports a failed checkout attempt to the shared abuse counter, then returns the error state. */
async function checkoutFailed(ip: string | null, error: string, fieldErrors?: Record<string, string>): Promise<CheckoutState> {
  await recordFailedAttempt(ip, 'checkout_failed');
  return fieldErrors ? { error, fieldErrors } : { error };
}

/** Starts (or restarts) online payment for an unpaid order the viewer can access. */
export async function retryPayment(number: string, token: string): Promise<{ error?: string; link?: string }> {
  const o = await db.query.order.findFirst({ where: eq(order.number, number) });
  if (
    !o ||
    o.accessToken !== token ||
    o.paymentStatus === 'paid' ||
    o.status === 'cancelled' ||
    o.status === 'flagged' ||
    !features.flutterwave
  ) {
    return { error: 'This order can\u2019t be paid online.' };
  }
  try {
    const link = await createPaymentLink({
      txRef: `${o.number}_${Date.now().toString(36)}`,
      amount: o.total,
      redirectUrl: `${siteConfig.url}/api/payments/flutterwave/callback`,
      customer: { email: o.email, name: o.shippingAddress.fullName, phone: o.shippingAddress.phone },
      title: siteConfig.name,
    });
    return { link };
  } catch (err) {
    console.error('[retryPayment]', err);
    return { error: 'Could not create payment link. Please try again.' };
  }
}
