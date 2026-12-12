'use client';

import { useActionState, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { saveCoupon, toggleCoupon } from '@/app/actions/admin-catalog';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/sheet';
import { cn, formatNaira } from '@/lib/format';
import { PageHeader, td, th } from '../ui';

type C = {
  id: string;
  code: string;
  description: string | null;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number;
  minSubtotal: number;
  maxRedemptions: number | null;
  redemptions: number;
  endsAt: string;
  active: boolean;
  expired: boolean;
};

const describe = (c: Pick<C, 'type' | 'value'>) => (c.type === 'percent' ? `${c.value}% off` : c.type === 'fixed' ? `${formatNaira(c.value)} off` : 'Free delivery');

export function CouponManager({ coupons }: { coupons: C[] }) {
  const [editing, setEditing] = useState<C | 'new' | null>(null);
  return (
    <div>
      <PageHeader title="Discounts">
        <Button onClick={() => setEditing('new')}>Create discount</Button>
      </PageHeader>
      <div className="overflow-x-auto rounded-sm border border-line bg-paper">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line">
            <tr><th className={th}>Code</th><th className={th}>Discount</th><th className={th}>Minimum</th><th className={th}>Used</th><th className={th}>Ends</th><th className={th}>Status</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className={td}><span className="font-mono font-semibold">{c.code}</span>{c.description && <><br /><span className="text-xs text-ink-soft">{c.description}</span></>}</td>
                <td className={td}>{describe(c)}</td>
                <td className={cn(td, 'tabular')}>{c.minSubtotal ? formatNaira(c.minSubtotal) : 'None'}</td>
                <td className={cn(td, 'tabular')}>{c.redemptions}{c.maxRedemptions ? ` / ${c.maxRedemptions}` : ''}</td>
                <td className={td}>{c.endsAt || 'Never'}</td>
                <td className={td}>
                  <button
                    onClick={async () => {
                      await toggleCoupon(c.id, !c.active);
                      toast.success(c.active ? `${c.code} paused` : `${c.code} turned on`);
                    }}
                    className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', c.expired ? 'bg-mist-deep text-ink-soft' : c.active ? 'bg-ok-wash text-ok' : 'bg-mist-deep text-ink-soft')}
                    aria-label={c.active ? `Pause ${c.code}` : `Turn on ${c.code}`}
                  >
                    {c.expired ? 'Expired' : c.active ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className={cn(td, 'text-right')}><button className="text-sm font-semibold text-adire hover:underline" onClick={() => setEditing(c)}>Edit</button></td>
              </tr>
            ))}
            {coupons.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-ink-soft">No discount codes yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <Modal open={editing !== null} onOpenChange={(o) => !o && setEditing(null)} title={editing === 'new' ? 'Create discount' : 'Edit discount'}>
        {editing !== null && <CouponForm initial={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </div>
  );
}

function CouponForm({ initial, onDone }: { initial: C | null; onDone: () => void }) {
  const [state, action, pending] = useActionState(saveCoupon, null);
  const [type, setType] = useState<C['type']>(initial?.type ?? 'percent');
  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message);
      onDone();
    }
  }, [state, onDone]);
  const err = state?.errors ?? {};
  const errorFor = (k: string) => (err[k] ? <p className="mt-1 text-sm text-sale">{err[k]}</p> : null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div>
        <label className="label" htmlFor="cp-code">Code</label>
        <input id="cp-code" name="code" defaultValue={initial?.code} className="field font-mono uppercase" required />
        {errorFor('code')}
      </div>
      <div>
        <label className="label" htmlFor="cp-type">Type</label>
        <select id="cp-type" name="type" value={type} onChange={(e) => setType(e.target.value as C['type'])} className="field">
          <option value="percent">Percentage off</option>
          <option value="fixed">Fixed amount off</option>
          <option value="free_shipping">Free delivery</option>
        </select>
      </div>
      {type !== 'free_shipping' && (
        <div>
          <label className="label" htmlFor="cp-value">{type === 'percent' ? 'Percent' : 'Amount (₦)'}</label>
          <input id="cp-value" name="value" type="number" min={0} defaultValue={initial?.value} className="field tabular" required />
          {errorFor('value')}
        </div>
      )}
      <div>
        <label className="label" htmlFor="cp-min">Minimum bag (₦)</label>
        <input id="cp-min" name="minSubtotal" type="number" min={0} defaultValue={initial?.minSubtotal ?? 0} className="field tabular" />
      </div>
      <div>
        <label className="label" htmlFor="cp-max">Usage limit (optional)</label>
        <input id="cp-max" name="maxRedemptions" type="number" min={1} defaultValue={initial?.maxRedemptions ?? ''} className="field tabular" />
      </div>
      <div>
        <label className="label" htmlFor="cp-ends">Ends on (optional)</label>
        <input id="cp-ends" name="endsAt" type="date" defaultValue={initial?.endsAt} className="field" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="cp-desc">Shown to customers (optional)</label>
        <input id="cp-desc" name="description" defaultValue={initial?.description ?? ''} className="field" placeholder="e.g. 10% off your first order" />
      </div>
      <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
        <input type="checkbox" name="active" defaultChecked={initial?.active ?? true} className="size-4 accent-[var(--color-adire)]" /> Active
      </label>
      {state && !state.ok && <p className="text-sm text-sale sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" loading={pending}>{initial ? 'Save discount' : 'Create discount'}</Button>
      </div>
    </form>
  );
}
