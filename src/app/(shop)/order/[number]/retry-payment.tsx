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
        const res = await retryPayment(number, token);
        if (res?.error) {
          toast.error(res.error);
          setBusy(false);
        }
      }}
    >
      Pay now
    </Button>
  );
}
