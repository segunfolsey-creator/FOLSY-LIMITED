'use client';

import { useActionState, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { deleteAddress, saveAddress } from '@/app/actions/account';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/bits';
import { Modal } from '@/components/ui/sheet';
import { NIGERIAN_STATES } from '@/lib/shipping';

type Addr = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; state: string; isDefault: boolean };

export function AddressBook({ addresses }: { addresses: Addr[] }) {
  const [editing, setEditing] = useState<Addr | 'new' | null>(null);
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold font-semiwide">Addresses</h2>
        {addresses.length > 0 && <Button variant="outline" size="sm" onClick={() => setEditing('new')}>Add address</Button>}
      </div>
      {addresses.length === 0 ? (
        <EmptyState title="No saved addresses" body="Save your home or office address for one-tap checkout.">
          <Button onClick={() => setEditing('new')}>Add an address</Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="rounded-sm border border-line p-5 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{a.label}</p>
                {a.isDefault && <span className="rounded-full bg-adire-wash px-2 py-0.5 text-xs font-semibold text-adire">Default</span>}
              </div>
              <p className="mt-2 leading-relaxed text-ink-soft">
                {a.fullName}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state}<br />{a.phone}
              </p>
              <div className="mt-4 flex gap-4">
                <button className="link font-semibold" onClick={() => setEditing(a)}>Edit</button>
                <button
                  className="text-ink-soft hover:text-sale"
                  onClick={async () => {
                    if (!confirm('Delete this address?')) return;
                    await deleteAddress(a.id);
                    toast.success('Address deleted');
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={editing !== null} onOpenChange={(o) => !o && setEditing(null)} title={editing === 'new' ? 'Add an address' : 'Edit address'}>
        {editing !== null && <AddressForm initial={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </section>
  );
}

function AddressForm({ initial, onDone }: { initial: Addr | null; onDone: () => void }) {
  const [state, action, pending] = useActionState(saveAddress, null);
  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message);
      onDone();
    }
  }, [state, onDone]);
  const err = state?.errors ?? {};
  const input = (name: keyof Addr, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={`ad-${name}`}>{label}</label>
      <input id={`ad-${name}`} name={name} defaultValue={initial ? String(initial[name] ?? '') : ''} className="field" aria-invalid={Boolean(err[name])} {...props} />
      {err[name] && <p className="mt-1 text-sm text-sale">{err[name]}</p>}
    </div>
  );
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      {input('label', 'Label', { placeholder: 'Home, Office…', defaultValue: initial?.label ?? 'Home' })}
      {input('fullName', 'Full name', { autoComplete: 'name' })}
      {input('phone', 'Phone number', { autoComplete: 'tel', inputMode: 'tel' })}
      {input('city', 'City or area', { autoComplete: 'address-level2' })}
      <div className="sm:col-span-2">{input('line1', 'Street address', { autoComplete: 'address-line1' })}</div>
      <div className="sm:col-span-2">{input('line2', 'Landmark or apartment (optional)', { autoComplete: 'address-line2' })}</div>
      <div>
        <label className="label" htmlFor="ad-state">State</label>
        <select id="ad-state" name="state" defaultValue={initial?.state ?? 'Lagos'} className="field">
          {NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <label className="flex items-center gap-2.5 self-end pb-3 text-sm">
        <input type="checkbox" name="isDefault" defaultChecked={initial?.isDefault} className="size-4 accent-[var(--color-adire)]" /> Use as default
      </label>
      {state && !state.ok && !state.errors && <p className="text-sm text-sale sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" loading={pending}>Save address</Button>
      </div>
    </form>
  );
}
