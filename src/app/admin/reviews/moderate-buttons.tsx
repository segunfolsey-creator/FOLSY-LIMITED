'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { moderateReview } from '@/app/actions/admin-catalog';
import { Button } from '@/components/ui/button';

export function ModerateButtons({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const act = (s: 'approved' | 'rejected') =>
    start(async () => {
      await moderateReview(id, s);
      toast.success(s === 'approved' ? 'Review published' : 'Review rejected');
    });
  return (
    <div className="flex gap-2">
      {status !== 'approved' && <Button size="sm" disabled={pending} onClick={() => act('approved')}>Publish</Button>}
      {status !== 'rejected' && <Button size="sm" variant="outline" disabled={pending} onClick={() => act('rejected')}>Reject</Button>}
    </div>
  );
}
