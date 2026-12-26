'use client';

import { Lock } from 'lucide-react';
import { CartLineRow, FreeShippingMeter } from '@/components/cart/cart-drawer';
import { CouponField } from '@/components/cart/coupon-field';
import { RecentlyViewed } from '@/components/product/recently-viewed';
import { useShop } from '@/components/shop-provider';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/button';
import { formatNaira } from '@/lib/format';

export function CartPageView() {
  const { cart } = useShop();
  const discount = cart.coupon?.discount ?? 0;

  return (
    <>
      <div className="container-x pt-8">
        <h1 className="text-4xl font-extrabold font-wide">Your bag</h1>
        {cart.items.length === 0 ? (
          <EmptyState title="Your bag is empty" body="Add a few favourites and they’ll wait for you here — even if you sign in on another device.">
            <ButtonLink href="/shop?sort=newest">Shop new in</ButtonLink>
            <ButtonLink href="/wishlist" variant="outline">View wishlist</ButtonLink>
          </EmptyState>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
            <div>
              <FreeShippingMeter subtotal={cart.subtotal - discount} />
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {cart.items.map((l) => <CartLineRow key={l.id} line={l} />)}
              </ul>
            </div>
            <aside className="h-fit space-y-5 rounded-xs bg-mist p-6 lg:sticky lg:top-32" aria-label="Order summary">
              <h2 className="text-lg font-bold">Summary</h2>
              <CouponField />
              <dl className="space-y-2.5 text-sm tabular">
                <div className="flex justify-between"><dt>Subtotal ({cart.count} {cart.count === 1 ? 'item' : 'items'})</dt><dd>{formatNaira(cart.subtotal)}</dd></div>
                {discount > 0 && <div className="flex justify-between text-ok"><dt>Discount</dt><dd>−{formatNaira(discount)}</dd></div>}
                <div className="flex justify-between text-ink-soft"><dt>Delivery</dt><dd>Calculated at checkout</dd></div>
                <div className="flex justify-between border-t border-line pt-3 text-base font-bold"><dt>Total</dt><dd>{formatNaira(cart.subtotal - discount)}</dd></div>
              </dl>
              <ButtonLink href="/checkout" size="lg" className="w-full">Checkout</ButtonLink>
              <p className="flex items-center justify-center gap-1.5 text-xs text-ink-soft"><Lock className="size-3.5" /> Secure checkout. Payment required before delivery.</p>
            </aside>
          </div>
        )}

        {cart.saved.length > 0 && (
          <section className="mt-16" aria-labelledby="saved-h">
            <h2 id="saved-h" className="text-2xl font-bold font-semiwide">Saved for later ({cart.saved.length})</h2>
            <ul className="mt-4 grid gap-x-8 divide-y divide-line border-y border-line md:grid-cols-2 md:divide-y-0">
              {cart.saved.map((l) => <CartLineRow key={l.id} line={l} />)}
            </ul>
          </section>
        )}
      </div>
      <RecentlyViewed />
    </>
  );
}
