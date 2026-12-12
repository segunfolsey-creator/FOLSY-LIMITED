'use client';

import { useActionState } from 'react';
import { updateOrderStatus } from '@/app/actions/admin-orders';
import { Button } from '@/components/ui/button';
import { ORDER_STATUS_LABEL } from '@/lib/pricing';

const NEXT: Record<string, string[]> = {
  pending_payment: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
};

export function StatusForm({ orderId, current }: { orderId: string; current: string }) {
  const [state, action, pending] = useActionState(updateOrderStatus, null);
  const options = NEXT[current] ?? [];
  if (!options.length) return <p className="text-sm text-ink-soft">This order is closed.</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <label className="label" htmlFor="st">Move to</label>
      <select id="st" name="status" className="field" defaultValue={options[0]}>
        {options.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
      </select>
      <label className="label" htmlFor="st-note">Note for the customer (optional)</label>
      <input id="st-note" name="note" className="field" placeholder="e.g. Rider: Musa, 0803…" maxLength={300} />
      <Button type="submit" loading={pending} className="w-full">Update status</Button>
      {state && <p className={state.ok ? 'text-sm text-ok' : 'text-sm text-sale'} role="status">{state.message}</p>}
      <p className="text-xs text-ink-soft">The customer gets an email for every change. Cancelling returns items to stock.</p>
    </form>
  );
}
