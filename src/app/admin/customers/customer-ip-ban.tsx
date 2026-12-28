'use client';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { banIp, unbanIp } from '@/app/actions/admin-security';
import { Button } from '@/components/ui/button';

export function CustomerIpBan({ ip, isBanned: initBanned, banId: initBanId }: { ip: string; isBanned: boolean; banId: string | null }) {
  const [banned, setBanned] = useState(initBanned);
  const [banId, setBanId] = useState(initBanId);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs">{ip}</span>
      {banned ? (
        <Button
          variant="ghost"
          size="sm"
          loading={pending}
          onClick={() => startTransition(async () => {
            if (!banId) return;
            const r = await unbanIp(banId);
            if (r.ok) { toast.success(`${ip} unbanned`); setBanned(false); setBanId(null); }
            else toast.error(r.message);
          })}
        >Unban</Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          loading={pending}
          onClick={() => startTransition(async () => {
            const r = await banIp(ip, `Manual ban from customers page`);
            if (r.ok) { toast.success(`${ip} banned`); setBanned(true); if (r.id) setBanId(r.id); }
            else toast.error(r.message);
          })}
        >Ban</Button>
      )}
    </div>
  );
}
