import { NextResponse, type NextRequest } from 'next/server';
import { verifyTransaction } from '@/lib/flutterwave';
import { markOrderPaid } from '@/server/orders';

/**
 * Flutterwave webhook (backup for customers who close the tab before redirecting back).
 * Authenticated with the secret hash set in the Flutterwave dashboard, then re-verified via the API.
 */
export async function POST(req: NextRequest) {
  const expected = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!expected || req.headers.get('verif-hash') !== expected) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as { event?: string; data?: { id?: number } } | null;
  if (body?.event === 'charge.completed' && body.data?.id) {
    const tx = await verifyTransaction(String(body.data.id));
    if (tx && tx.status === 'successful' && tx.currency === 'NGN') {
      await markOrderPaid(tx.txRef.split('_')[0], String(tx.id), tx.amount);
    }
  }
  return NextResponse.json({ ok: true });
}
