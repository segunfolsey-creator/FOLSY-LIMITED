'use client';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { banIp, unbanIp } from '@/app/actions/admin-security';
import { Button } from '@/components/ui/button';

type Visitor = { ip: string | null; country: string | null; count: number };

export function RecentVisitorIps({
  visitors,
  bannedIps: initBannedIps,
  banIdMap: initBanIdMap,
}: {
  visitors: Visitor[];
  bannedIps: string[];
  banIdMap: Record<string, string>;
}) {
  const [bannedSet, setBannedSet] = useState(() => new Set(initBannedIps));
  const [banIdMap, setBanIdMap] = useState(initBanIdMap);
  const [pending, startTransition] = useTransition();

  if (visitors.length === 0) {
    return <p className="text-sm text-ink-soft">No visitors in the last hour.</p>;
  }

  return (
    <ul className="divide-y divide-line text-sm">
      {visitors.map((v) => {
        if (!v.ip) return null;
        const isBanned = bannedSet.has(v.ip);
        return (
          <li key={v.ip} className="flex items-center gap-3 py-2">
            <span className="font-mono text-xs w-32 shrink-0">{v.ip}</span>
            <span className="flex-1 text-ink-soft text-xs">{v.country ?? '?'} &mdash; {v.count} event{v.count !== 1 ? 's' : ''}</span>
            {isBanned ? (
              <Button
                variant="ghost"
                size="sm"
                loading={pending}
                onClick={() => startTransition(async () => {
                  const id = banIdMap[v.ip!];
                  if (!id) return;
                  const r = await unbanIp(id);
                  if (r.ok) {
                    toast.success(`${v.ip} unbanned`);
                    setBannedSet((s) => { const n = new Set(s); n.delete(v.ip!); return n; });
                  } else toast.error(r.message);
                })}
              >Unban</Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                loading={pending}
                onClick={() => startTransition(async () => {
                  const r = await banIp(v.ip!, 'Manual ban from admin overview');
                  if (r.ok) {
                    toast.success(`${v.ip} banned`);
                    setBannedSet((s) => new Set([...s, v.ip!]));
                    if (r.id) setBanIdMap((m) => ({ ...m, [v.ip!]: r.id! }));
                  } else toast.error(r.message);
                })}
              >Ban</Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
