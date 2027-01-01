'use client';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { banIp, unbanIp } from '@/app/actions/admin-security';
import { Panel } from '../../ui';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/format';
import { IpLocationLookup } from '@/components/admin/ip-location-lookup';

type BanInfo = { id: string; reason: string; expiresAt: string | null } | null;

function FraudPill({ score }: { score: number | null }) {
  if (score === null) return <span className="text-ink-faint text-sm">—</span>;
  const cls = score >= 60
    ? 'bg-sale/20 text-sale'
    : score >= 30
    ? 'bg-danfo/25 text-night'
    : 'bg-adire-wash text-adire';
  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', cls)}>
      {score}/100
    </span>
  );
}

export function IpSecurityPanel({
  ip,
  fraudScore,
  orderNumber,
  ban: initialBan,
}: {
  ip: string | null;
  fraudScore: number | null;
  orderNumber: string;
  ban: BanInfo;
}) {
  const [ban, setBan] = useState<BanInfo>(initialBan);
  const [showForm, setShowForm] = useState(false);
  const [reason, setReason] = useState(`Manual ban: suspicious order ${orderNumber}`);
  const [expiresAt, setExpiresAt] = useState('');
  const [pending, startTransition] = useTransition();

  if (!ip) {
    return (
      <Panel title="IP & Security">
        <p className="text-sm text-ink-faint">IP not recorded</p>
      </Panel>
    );
  }

  function handleBan(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await banIp(ip!, reason, expiresAt || undefined);
      if (result.ok) {
        toast.success(result.message);
        setBan({ id: 'pending-reload', reason, expiresAt: expiresAt || null });
        setShowForm(false);
      } else {
        toast.error(result.message);
      }
    });
  }

  function handleUnban() {
    if (!ban) return;
    startTransition(async () => {
      const result = await unbanIp(ban.id);
      if (result.ok) {
        toast.success(`${ip} unbanned`);
        setBan(null);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Panel title="IP & Security">
      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-ink-soft">IP address</dt>
          <dd className="font-mono font-semibold">{ip}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-ink-soft">Fraud score</dt>
          <dd><FraudPill score={fraudScore} /></dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-ink-soft">Status</dt>
          <dd>
            {ban ? (
              <span className="rounded-full bg-sale/20 px-2.5 py-0.5 text-xs font-semibold text-sale">Banned</span>
            ) : (
              <span className="rounded-full bg-ok/20 px-2.5 py-0.5 text-xs font-semibold text-ok">Not banned</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 border-t border-line pt-4">
        <p className="mb-2 text-xs font-semibold text-ink-soft">IP Location</p>
        <IpLocationLookup ip={ip} />
      </div>

      {ban ? (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-ink-soft">Reason: {ban.reason}</p>
          {ban.expiresAt && <p className="text-xs text-ink-soft">Expires: {ban.expiresAt.slice(0, 16).replace('T', ' ')}</p>}
          <Button variant="ghost" size="sm" loading={pending} onClick={handleUnban}>Unban</Button>
        </div>
      ) : (
        <div className="mt-4">
          {showForm ? (
            <form onSubmit={handleBan} className="space-y-3">
              <div>
                <label className="label text-xs" htmlFor="ban-reason-order">Reason</label>
                <input
                  id="ban-reason-order"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="field text-sm"
                  required
                />
              </div>
              <div>
                <label className="label text-xs" htmlFor="ban-expiry-order">Expires (optional)</label>
                <input
                  id="ban-expiry-order"
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="field text-sm"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" variant="danger" loading={pending}>Confirm ban</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <Button size="sm" variant="danger" onClick={() => setShowForm(true)}>Ban this IP</Button>
          )}
        </div>
      )}
    </Panel>
  );
}
