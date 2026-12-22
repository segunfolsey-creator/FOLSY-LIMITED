import { NextResponse, type NextRequest } from 'next/server';
import { verifyTransaction } from '@/lib/flutterwave';
import { markOrderPaid } from '@/server/orders';
import { db } from '@/db';
import { order } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { logger } from '@/lib/logger';

/**
 * Flutterwave webhook (backup for customers who close the tab before redirecting back).
 * Authenticated with the secret hash set in the Flutterwave dashboard, then re-verified via the API.
 * 
 * CSRF PROTECTION: Intentionally omitted for this webhook endpoint because:
 * 1. Called by Flutterwave's servers (external service), not user browsers
 * 2. Protected by secret-based authentication (verif-hash header validation)
 * 3. Idempotency checks prevent replay attacks (lines 32-45)
 * 4. Additional verification via Flutterwave API before processing (line 31)
 * 
 * This webhook is exempt from browser-based CSRF attacks as it's a server-to-server
 * integration with its own authentication mechanism.
 */
export async function POST(req: NextRequest) {
  // Content-Type validation
  const contentType = req.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return NextResponse.json({ error: 'Invalid content type' }, { status: 415 });
  }

  // Webhook authentication via secret hash (set in Flutterwave dashboard)
  const expected = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!expected || req.headers.get('verif-hash') !== expected) {
    logger.warn({ headers: { 'verif-hash': req.headers.get('verif-hash') } }, 'Flutterwave webhook auth failed');
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { 
    event?: string; 
    data?: { id?: number };
    'event.id'?: string; 
  } | null;

  if (body?.event === 'charge.completed' && body.data?.id) {
    const tx = await verifyTransaction(String(body.data.id));
    if (tx && tx.status === 'successful' && tx.currency === 'NGN') {
      // Check if already processed (idempotency)
      const orderNumber = tx.txRef.split('_')[0];
      const existing = await db.query.order.findFirst({
        where: and(
          eq(order.number, orderNumber),
          eq(order.paymentStatus, 'paid'),
          eq(order.paymentReference, String(tx.id))
        ),
      });
      
      if (existing) {
        // Already processed - return success without duplicate processing
        logger.info({ orderNumber, transactionId: tx.id }, 'Duplicate webhook ignored');
        return NextResponse.json({ ok: true, duplicate: true });
      }

      await markOrderPaid(orderNumber, String(tx.id), tx.amount);
      logger.info({ orderNumber, transactionId: tx.id, amount: tx.amount }, 'Order marked paid via webhook');
    }
  }

  return NextResponse.json({ ok: true });
}
