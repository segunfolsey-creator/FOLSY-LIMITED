import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import sql from '@/lib/db';

/**
 * POST /api/webhook
 *
 * Flutterwave calls this URL when a payment is completed (success or failure).
 * This is the SERVER-SIDE source of truth for payment confirmation — more
 * reliable than the client-side callback since it doesn't depend on the
 * customer's browser staying open.
 *
 * Setup in Flutterwave dashboard:
 *   Settings → Webhooks → Add webhook URL:
 *   https://folsey.vercel.app/api/webhook
 *
 * Requires in .env:
 *   FLUTTERWAVE_WEBHOOK_SECRET  — from Flutterwave dashboard → Settings → Webhooks
 *   FLUTTERWAVE_SECRET_KEY      — to verify transaction via Flutterwave API
 */

// Verify Flutterwave webhook signature — FAIL CLOSED if secret not set
function verifyWebhookSignature(payload: string, signature: string): boolean {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_SECRET;
  if (!secret) {
    // SECURITY: reject ALL requests if secret is not configured — never allow bypass
    console.error('[webhook] FLUTTERWAVE_WEBHOOK_SECRET is not set — rejecting request');
    return false;
  }
  if (!signature) return false;
  try {
    const hash = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    // Timing-safe comparison prevents timing oracle attacks
    const hashBuf = Buffer.from(hash,      'hex');
    const sigBuf  = Buffer.from(signature, 'hex');
    if (hashBuf.length !== sigBuf.length) return false;
    return crypto.timingSafeEqual(hashBuf, sigBuf);
  } catch {
    return false;
  }
}

// Verify transaction directly with Flutterwave API (double-check)
async function verifyTransaction(transactionId: string): Promise<{ verified: boolean; amount: number; currency: string; status: string }> {
  try {
    const res = await fetch(`https://api.flutterwave.com/v3/transactions/${transactionId}/verify`, {
      headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}` },
    });
    const data = await res.json();
    if (data.status === 'success' && data.data?.status === 'successful') {
      return { verified: true, amount: data.data.amount, currency: data.data.currency, status: data.data.status };
    }
    return { verified: false, amount: 0, currency: 'NGN', status: data.data?.status || 'unknown' };
  } catch (err) {
    console.error('[webhook] Transaction verify error:', err);
    return { verified: false, amount: 0, currency: 'NGN', status: 'error' };
  }
}

// Fire-and-forget: send notifications without blocking the webhook response
async function sendAdminNotifications(order: Record<string, any>) {
  const baseUrl        = process.env.NEXT_PUBLIC_APP_URL || 'https://folsey.vercel.app';
  const internalSecret = process.env.INTERNAL_API_SECRET || '';

  await Promise.allSettled([
    fetch(`${baseUrl}/api/notify`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
      body:    JSON.stringify({ type: 'order', data: order }),
    }),
    fetch(`${baseUrl}/api/email`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
      body:    JSON.stringify({ type: 'order', data: order }),
    }),
  ]);
}

export async function POST(req: NextRequest) {
  let rawBody = '';

  try {
    rawBody = await req.text();

    // ── Verify signature ──────────────────────────────────────────────────
    const signature = req.headers.get('verif-hash') || req.headers.get('x-flutterwave-signature') || '';
    if (!verifyWebhookSignature(rawBody, signature)) {
      console.warn('[webhook] Invalid signature — rejected');
      return NextResponse.json({ status: 'invalid_signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);

    // ── Only handle successful charges ────────────────────────────────────
    if (event.event !== 'charge.completed') {
      return NextResponse.json({ status: 'ignored', event: event.event });
    }

    const txData = event.data;
    if (!txData || txData.status !== 'successful') {
      return NextResponse.json({ status: 'not_successful', txStatus: txData?.status });
    }

    const transactionId = txData.id?.toString();
    const orderId       = txData.tx_ref; // This is the order ID we set as tx_ref

    if (!orderId) {
      return NextResponse.json({ status: 'missing_tx_ref' }, { status: 400 });
    }

    // ── Double-verify with Flutterwave API ────────────────────────────────
    const verification = await verifyTransaction(transactionId);
    if (!verification.verified) {
      console.warn(`[webhook] Transaction ${transactionId} failed verification:`, verification.status);
      return NextResponse.json({ status: 'verification_failed' }, { status: 400 });
    }

    // ── Update order in DB ────────────────────────────────────────────────
    const updated = await sql`
      UPDATE orders
      SET status  = 'processing',
          flw_ref = ${transactionId}
      WHERE id = ${orderId}
      RETURNING *
    `;

    if (updated.length === 0) {
      console.warn(`[webhook] Order ${orderId} not found in DB`);
      // Still return 200 so Flutterwave doesn't retry
      return NextResponse.json({ status: 'order_not_found' });
    }

    const order = updated[0];

    // ── Fetch full order with items for notification ───────────────────────
    // The items column is stored as JSONB — parse it properly
    const orderForNotification = {
      ...order,
      items:           typeof order.items    === 'string' ? JSON.parse(order.items)    : order.items,
      customer:        typeof order.customer === 'string' ? JSON.parse(order.customer) : order.customer,
      id:              order.id,
      totalNGN:        order.total_ngn,
      subtotalNGN:     order.subtotal_ngn,
      discountNGN:     order.discount_ngn,
      shippingNGN:     order.shipping_ngn,
      fulfillmentType: order.fulfillment_type,
      flwRef:          transactionId,
      date:            order.date,
      trackingNumber:  order.tracking_number,
    };

    // ── Send notifications (non-blocking) ─────────────────────────────────
    sendAdminNotifications(orderForNotification).catch(err =>
      console.error('[webhook] Notification error:', err)
    );

    console.log(`[webhook] ✅ Order ${orderId} confirmed — ₦${order.total_ngn}`);
    return NextResponse.json({ status: 'success', orderId });

  } catch (err: any) {
    console.error('[webhook] Error processing webhook:', err.message, '\nBody:', rawBody.slice(0, 200));
    // Return 200 so Flutterwave doesn't keep retrying for server errors
    return NextResponse.json({ status: 'error', message: err.message });
  }
}
