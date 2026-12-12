'use client';

import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { useShop } from '@/components/shop-provider';
import { Button } from '@/components/ui/button';
import { formatNaira } from '@/lib/format';

export function CouponField() {
  const { cart, applyCoupon, removeCoupon } = useShop();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (cart.coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xs bg-ok-wash px-3 py-2.5 text-sm text-ok">
        <span className="flex items-center gap-2">
          <Tag className="size-4" />
          <span>
            <b>{cart.coupon.code}</b> {cart.coupon.freeShipping ? '— free standard delivery' : `— you save ${formatNaira(cart.coupon.discount)}`}
          </span>
        </span>
        <button type="button" onClick={removeCoupon} className="grid size-7 place-items-center rounded-xs hover:bg-ok/10" aria-label="Remove code">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Discount code</label>
        <input
          id="coupon"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          onKeyDown={async (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (!code.trim()) return;
              setBusy(true);
              setError(await applyCoupon(code));
              setBusy(false);
            }
          }}
          placeholder="Discount code"
          className="field h-11 flex-1 uppercase placeholder:normal-case"
          aria-invalid={Boolean(error || cart.couponError)}
          aria-describedby="coupon-msg"
          autoComplete="off"
        />
        <Button
          variant="outline"
          className="h-11"
          loading={busy}
          disabled={!code.trim()}
          onClick={async () => {
            setBusy(true);
            setError(await applyCoupon(code));
            setBusy(false);
          }}
        >
          Apply
        </Button>
      </div>
      <p id="coupon-msg" className="mt-1.5 text-sm text-sale" role="alert">
        {error ?? cart.couponError ?? ''}
      </p>
    </div>
  );
}
