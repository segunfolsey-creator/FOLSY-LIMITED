'use client';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { lookupIp } from '@/app/actions/admin-security';
import { banIp, unbanIp } from '@/app/actions/admin-security';
import { Button } from '@/components/ui/button';

export function IpLookup() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupIp>> | null>(null);
  const [pending, startTransition] = useTransition();
  const [banPending, startBanTransition] = useTransition();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    startTransition(async () => {
      const data = await lookupIp(query.trim());
      setResult(data);
    });
  }

  return (
    <div>
      <form onSubmit={handleSearch} className="flex gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="field flex-1 font-mono"
          placeholder="Enter IP address e.g. 203.0.113.42"
        />
        <Button type="submit" loading={pending}>Look up</Button>
      </form>

      {result && (
        <div className="mt-4 rounded-sm border border-line bg-paper p-4 text-sm space-y-3">
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-base">{query}</span>
            {result.banned ? (
              <span className="rounded-full bg-sale/20 px-2.5 py-0.5 text-xs font-semibold text-sale">BANNED</span>
            ) : (
              <span className="rounded-full bg-ok/20 px-2.5 py-0.5 text-xs font-semibold text-ok">Not banned</span>
            )}
          </div>
          {result.banned && result.banReason && (
            <p className="text-ink-soft">Reason: <span className="font-medium text-ink">{result.banReason}</span></p>
          )}
          {result.banned && result.banExpires && (
            <p className="text-ink-soft">Expires: <span className="font-medium text-ink">{result.banExpires}</span></p>
          )}
          {result.banned && !result.banExpires && (
            <p className="text-ink-soft">Duration: <span className="font-medium text-ink">Permanent</span></p>
          )}
          <dl className="grid grid-cols-3 gap-3">
            <div className="rounded-xs bg-mist p-3">
              <dt className="text-xs text-ink-soft">Orders (30 days)</dt>
              <dd className="mt-1 text-2xl font-bold tabular">{result.orderCount30d}</dd>
            </div>
            <div className="rounded-xs bg-mist p-3">
              <dt className="text-xs text-ink-soft">Analytics events (7 days)</dt>
              <dd className="mt-1 text-2xl font-bold tabular">{result.analyticsCount7d}</dd>
            </div>
            <div className="rounded-xs bg-mist p-3">
              <dt className="text-xs text-ink-soft">Failed attempts</dt>
              <dd className={`mt-1 text-2xl font-bold tabular ${result.failedAttemptCount > 0 ? 'text-sale' : ''}`}>{result.failedAttemptCount}</dd>
            </div>
          </dl>
          <div className="flex gap-3 pt-1">
            {result.banned && result.banId ? (
              <Button
                variant="ghost"
                loading={banPending}
                onClick={() => startBanTransition(async () => {
                  const r = await unbanIp(result.banId!);
                  if (r.ok) { toast.success(`${query} unbanned`); setResult({ ...result, banned: false, banId: null, banReason: null, banExpires: null }); }
                  else toast.error(r.message);
                })}
              >Unban</Button>
            ) : (
              <Button
                variant="danger"
                loading={banPending}
                onClick={() => startBanTransition(async () => {
                  const r = await banIp(query.trim(), `Manual ban from IP lookup`);
                  if (r.ok) { toast.success(`${query} banned`); setResult({ ...result, banned: true, banId: r.id ?? null }); }
                  else toast.error(r.message);
                })}
              >Ban this IP</Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
