'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { approveFlaggedOrder, cancelFlaggedOrder } from '@/app/actions/admin-security';
import { Button } from '@/components/ui/button';

export function FlaggedOrderActions({ orderId }: { orderId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex justify-end gap-2">
      <Button
        loading={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await approveFlaggedOrder(orderId);
            if (result.ok) toast.success(result.message);
            else toast.error(result.message);
          })
        }
      >
        Approve
      </Button>
      <Button
        variant="ghost"
        loading={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await cancelFlaggedOrder(orderId);
            if (result.ok) toast.success(result.message);
            else toast.error(result.message);
          })
        }
      >
        Cancel
      </Button>
    </div>
  );
}
