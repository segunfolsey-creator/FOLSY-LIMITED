'use client';

import { useTransition } from 'react';import { toast } from 'sonner';
import { banIp, unbanIp } from '@/app/actions/admin-security';
import { Button } from '@/components/ui/button';

export function BanForm() {
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          const result = await banIp(
            String(data.get('ip') ?? ''),
            String(data.get('reason') ?? ''),
            String(data.get('expiresAt') ?? '') || undefined,
          );
          if (result.ok) {
            toast.success(result.message);
            form.reset();
          } else {
            toast.error(result.message);
          }
        });
      }}
    >
      <div>
        <label className="label" htmlFor="ban-ip">IP address</label>
        <input id="ban-ip" name="ip" className="field font-mono" placeholder="e.g. 203.0.113.10" required />
      </div>
      <div>
        <label className="label" htmlFor="ban-reason">Reason</label>
        <input id="ban-reason" name="reason" className="field" placeholder="e.g. Repeated fraudulent orders" required />
      </div>
      <div>
        <label className="label" htmlFor="ban-expiry">Expires (optional)</label>
        <input id="ban-expiry" name="expiresAt" type="datetime-local" className="field" />
      </div>
      <div className="sm:col-span-3">
        <Button type="submit" loading={pending}>Ban IP</Button>
      </div>
    </form>
  );
}

export function UnbanButton({ id, ip }: { id: string; ip: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      loading={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await unbanIp(id);
          if (result.ok) toast.success(`${ip} unbanned`);
          else toast.error(result.message);
        })
      }
    >
      Unban
    </Button>
  );
}
