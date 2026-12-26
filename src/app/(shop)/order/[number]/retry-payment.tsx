'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { retryPayment } from '@/app/actions/checkout';
import { Button } from '@/components/ui/button';

export function RetryPaymentButton({ number, token }: { number: string; token: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          const res = await retryPayment(number, token);
          if (res?.error) {
            toast.error(res.error);
            setBusy(false);
          } else if ('link' in res && res.link) {
            window.location.href = res.link as string;
          }
        } catch {
          toast.error('Something went wrong. Please try again.');
          setBusy(false);
        }
      }}
    >
      Pay now
    </Button>
  );
}
