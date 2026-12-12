'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useShop } from '@/components/shop-provider';
import { ButtonLink } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { cn, formatNaira, pluralize } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping';
import type { CartLine } from '@/server/cart';

export function FreeShippingMeter({ subtotal }: { subtotal: number }) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  return (
    <div>
      <p className="text-sm">
        {remaining > 0 ? (
          <>
            Add <b className="tabular">{formatNaira(remaining)}</b> more for free standard delivery.
          </>
        ) : (
          <b className="text-ok">You’ve unlocked free standard delivery.</b>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist-deep" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
        <div className={cn('h-full rounded-full transition-[width] duration-500', remaining > 0 ? 'bg-adire' : 'bg-ok')} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function QuantityStepper({ value, max, onChange, size = 'sm' }: { value: number; max: number; onChange: (n: number) => void; size?: 'sm' | 'md' }) {
  const btn = cn('grid place-items-center hover:bg-mist disabled:opacity-30', size === 'md' ? 'size-11' : 'size-8');
  return (
    <div className="inline-flex items-center rounded-sm border border-line">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className={cn('text-center text-sm font-semibold tabular', size === 'md' ? 'w-10' : 'w-7')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= Math.min(max, 10)} aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CartLineRow({ line, compact }: { line: CartLine; compact?: boolean }) {
  const { updateQuantity, saveForLater } = useShop();
  const soldOut = line.stock <= 0;
  return (
    <li className="flex gap-4 py-4">
      <Link href={`/product/${line.slug}`} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xs bg-mist sm:w-24">
        {line.image && <Image src={line.image} alt={line.name} fill sizes="96px" className="object-cover" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/product/${line.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
              {line.name}
            </Link>
            <p className="mt-0.5 text-xs text-ink-soft">
              {line.color} / {line.size}
            </p>
          </div>
          <p className="text-sm font-semibold tabular">{formatNaira(line.unitPrice * line.quantity)}</p>
        </div>
        {soldOut ? (
          <p className="mt-1 text-xs font-medium text-sale">Sold out — this item won’t be included at checkout.</p>
        ) : line.quantity > line.stock ? (
          <p className="mt-1 text-xs font-medium text-sale">Only {line.stock} left.</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          {line.savedForLater ? (
            <button className="text-xs font-semibold text-adire hover:underline" onClick={() => saveForLater(line.id, false)}>
              Move to bag
            </button>
          ) : (
            <QuantityStepper value={line.quantity} max={line.stock} onChange={(n) => updateQuantity(line.id, n)} />
          )}
          <div className="flex items-center gap-3 text-xs">
            {!line.savedForLater && !compact && (
              <button className="text-ink-soft hover:text-ink hover:underline" onClick={() => saveForLater(line.id, true)}>
                Save for later
              </button>
            )}
            <button className="grid size-8 place-items-center rounded-sm text-ink-soft hover:bg-mist hover:text-sale" onClick={() => updateQuantity(line.id, 0)} aria-label={`Remove ${line.name}`}>
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen } = useShop();
  const empty = cart.items.length === 0;

  return (
    <Sheet
      open={cartOpen}
      onOpenChange={setCartOpen}
      title={`Your bag${cart.count ? ` (${cart.count})` : ''}`}
      footer={
        !empty && (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink-soft">Subtotal</span>
              <span className="text-lg font-bold tabular">{formatNaira(cart.subtotal)}</span>
            </div>
            <p className="text-xs text-ink-soft">Delivery and discount codes are calculated at checkout.</p>
            <ButtonLink href="/checkout" className="w-full" size="lg" onClick={() => setCartOpen(false)}>
              Checkout
            </ButtonLink>
            <ButtonLink href="/cart" variant="ghost" className="w-full" onClick={() => setCartOpen(false)}>
              View bag
            </ButtonLink>
          </div>
        )
      }
    >
      {empty ? (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <p className="text-xl font-bold font-semiwide">Your bag is empty</p>
          <p className="mt-2 text-sm text-ink-soft">Items you add will show up here. Start with this week’s new arrivals.</p>
          <ButtonLink href="/shop?sort=newest" className="mt-6" onClick={() => setCartOpen(false)}>
            Shop new in
          </ButtonLink>
          {cart.saved.length > 0 && (
            <Link href="/cart" onClick={() => setCartOpen(false)} className="link mt-4 text-sm">
              {pluralize(cart.saved.length, 'item')} saved for later
            </Link>
          )}
        </div>
      ) : (
        <div className="px-5">
          <div className="border-b border-line py-4">
            <FreeShippingMeter subtotal={cart.subtotal} />
          </div>
          <ul className="divide-y divide-line">
            {cart.items.map((l) => (
              <CartLineRow key={l.id} line={l} compact />
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  );
}
