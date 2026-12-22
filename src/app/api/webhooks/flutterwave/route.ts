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
 */
export async function POST(req: NextRequest) {
  // Content-Type validation
  const contentType = req.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return NextResponse.json({ error: 'Invalid content type' }, { status: 415 });
  }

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
