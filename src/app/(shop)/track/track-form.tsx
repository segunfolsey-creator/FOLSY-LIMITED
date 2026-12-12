'use client';

import { useActionState } from 'react';
import { trackOrder } from '@/app/actions/track';
import { Button } from '@/components/ui/button';

export function TrackForm() {
  const [state, action, pending] = useActionState(trackOrder, null);
  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <label htmlFor="t-number" className="label">Order number</label>
        <input id="t-number" name="number" required placeholder="FL-7K3Q9DP" className="field uppercase placeholder:normal-case" autoComplete="off" />
      </div>
      <div>
        <label htmlFor="t-email" className="label">Email</label>
        <input id="t-email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      {state?.error && <p className="text-sm text-sale" role="alert">{state.error}</p>}
      <Button type="submit" size="lg" className="w-full" loading={pending}>Find my order</Button>
    </form>
  );
}
