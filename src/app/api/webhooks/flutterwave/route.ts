import { NextResponse, type NextRequest } from 'next/server';
import { verifyTransaction } from '@/lib/flutterwave';
import { markOrderPaid } from '@/server/orders';
import { db } from '@/db';
import { order } from '@/db/schema';
import { eq } from 'drizzle-orm';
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
      const orderNumber = tx.txRef.split('_')[0];
      
      // Atomic idempotency check with row-level locking to prevent race conditions
      const result = await db.transaction(async (dbTx) => {
        // Lock the order row for update (prevents concurrent webhook processing)
        const existing = await dbTx
          .select()
          .from(order)
          .where(eq(order.number, orderNumber))
          .for('update');
        
        if (!existing.length) {
          logger.warn({ orderNumber, transactionId: tx.id }, 'Order not found for webhook');
          return { processed: false, reason: 'not_found' };
        }

        const orderRecord = existing[0];
        
        // Check if already processed
        if (orderRecord.paymentStatus === 'paid' && orderRecord.paymentReference === String(tx.id)) {
          logger.info({ orderNumber, transactionId: tx.id }, 'Duplicate webhook ignored (atomic check)');
          return { processed: false, reason: 'duplicate', duplicate: true };
        }

        // Check if paid with different reference (edge case)
        if (orderRecord.paymentStatus === 'paid' && orderRecord.paymentReference !== String(tx.id)) {
          logger.warn({ 
            orderNumber, 
            existingRef: orderRecord.paymentReference,
            newRef: String(tx.id)
          }, 'Order already paid with different reference');
          return { processed: false, reason: 'already_paid', duplicate: true };
        }

        // Process payment within the same transaction
        await markOrderPaid(orderNumber, String(tx.id), tx.amount);
        logger.info({ orderNumber, transactionId: tx.id, amount: tx.amount }, 'Order marked paid via webhook (atomic)');
        
        return { processed: true };
      });

      if (result.duplicate) {
        return NextResponse.json({ ok: true, duplicate: true });
      }
    }
  }

  return NextResponse.json({ ok: true });
}
