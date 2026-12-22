import { NextResponse, type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { order } from '@/db/schema';
import { verifyTransaction } from '@/lib/flutterwave';
import { cancelOrder, markOrderPaid } from '@/server/orders';
import { validateOrigin } from '@/lib/csrf';

/** Customer returns here from Flutterwave's hosted checkout. */
export async function GET(req: NextRequest) {
  // CSRF protection: validate origin for this state-changing callback
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const txRef = sp.get('tx_ref') ?? '';
  const number = txRef.split('_')[0];
  const o = number ? await db.query.order.findFirst({ where: eq(order.number, number) }) : null;
  if (!o) return NextResponse.redirect(new URL('/', req.url));

  const back = (extra: string) => NextResponse.redirect(new URL(`/order/${o.number}?t=${o.accessToken}&${extra}`, req.url));
  const status = sp.get('status');
  const transactionId = sp.get('transaction_id');

  if (status === 'cancelled') return back('payment=cancelled');
  if (!transactionId) return back('payment=failed');

  const tx = await verifyTransaction(transactionId);
  if (!tx || tx.status !== 'successful' || tx.currency !== 'NGN' || tx.txRef.split('_')[0] !== o.number) {
    return back('payment=failed');
  }
  const res = await markOrderPaid(o.number, String(tx.id), tx.amount);
  if (!res.ok) {
    if (res.reason === 'amount_mismatch') await cancelOrder(o.id, 'Payment amount did not match the order total', 'failed');
    return back('payment=failed');
  }
  return back('placed=1');
}
