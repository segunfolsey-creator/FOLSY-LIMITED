'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BellRing, GitCompareArrows, Heart, Ruler, Share2, Truck } from 'lucide-react';
import { requestStockAlert } from '@/app/actions/cart';
import { QuantityStepper } from '@/components/cart/cart-drawer';
import { useShop } from '@/components/shop-provider';
import { Button } from '@/components/ui/button';
import { Countdown } from '@/components/product/countdown';
import { Modal } from '@/components/ui/sheet';
import { cn, formatNaira } from '@/lib/format';
import { deliveryEstimate, FREE_SHIPPING_THRESHOLD, NIGERIAN_STATES } from '@/lib/shipping';

type Variant = { id: string; size: string; color: string; colorHex: string; stock: number };

export function PurchasePanel({
  product,
  variants,
}: {
  product: { id: string; name: string; slug: string; price: number; categorySlug: string; saleEndsAt: string | null; onSale: boolean };
  variants: Variant[];
}) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist, compare, toggleCompare, trackView } = useShop();
  const colors = useMemo(() => {
    const seen = new Map<string, string>();
    for (const v of variants) if (!seen.has(v.color)) seen.set(v.color, v.colorHex);
    return [...seen.entries()].map(([name, hex]) => ({ name, hex }));
  }, [variants]);

  const [color, setColor] = useState(colors[0]?.name ?? '');
  const sizes = variants.filter((v) => v.color === color);
  const singleSize = sizes.length === 1;
  const [variantId, setVariantId] = useState<string | null>(singleSize ? sizes[0].id : null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState<'add' | 'buy' | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [state, setState] = useState('Lagos');
  const selected = variants.find((v) => v.id === variantId) ?? null;

  useEffect(() => trackView(product.id), [product.id, trackView]);

  const saved = wishlist.has(product.id);
  const comparing = compare.includes(product.id);

  async function add(buyNow: boolean) {
    if (!selected) {
      setSizeError(true);
      document.getElementById('size-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setBusy(buyNow ? 'buy' : 'add');
    const ok = await addToCart(selected.id, qty, { openCart: !buyNow });
    setBusy(null);
    if (ok && buyNow) router.push('/checkout');
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
      } catch {
        /* dismissed */
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    }
  }

  return (
    <div className="space-y-6">
      {product.onSale && product.saleEndsAt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xs bg-danfo px-4 py-3 text-night">
          <span className="text-sm font-bold">Flash deal ends in</span>
          <Countdown endsAt={product.saleEndsAt} className="text-sm" />
        </div>
      )}

      {colors.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 text-sm">
            <span className="font-semibold">Colour:</span> {color}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setColor(c.name);
                  const s = variants.filter((v) => v.color === c.name);
                  setVariantId(s.length === 1 ? s[0].id : null);
                  setQty(1);
                }}
                aria-pressed={color === c.name}
                aria-label={c.name}
                title={c.name}
                className={cn('grid size-10 place-items-center rounded-full ring-offset-2 ring-offset-paper transition', color === c.name ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-ink-faint')}
              >
                <span className="size-8 rounded-full ring-1 ring-ink/10 ring-inset" style={{ backgroundColor: c.hex }} />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {!singleSize && (
        <fieldset id="size-picker">
          <div className="mb-2.5 flex items-center justify-between">
            <legend className="text-sm">
              <span className="font-semibold">Size:</span> {selected?.size ?? <span className="text-ink-soft">choose one</span>}
            </legend>
            <button type="button" onClick={() => setGuideOpen(true)} className="flex items-center gap-1.5 text-sm text-ink-soft underline underline-offset-4 hover:text-ink">
              <Ruler className="size-4" /> Size guide
            </button>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-2">
            {sizes.map((v) => {
              const out = v.stock <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setVariantId(v.id);
                    setSizeError(false);
                  }}
                  aria-pressed={variantId === v.id}
                  aria-label={`${v.size}${out ? ', sold out' : v.stock <= 3 ? `, only ${v.stock} left` : ''}`}
                  className={cn(
                    'relative h-12 rounded-sm border text-sm font-medium transition',
                    variantId === v.id ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink',
                    out && variantId !== v.id && 'text-ink-faint line-through decoration-ink-faint',
                  )}
                >
                  {v.size}
                  {!out && v.stock <= 3 && variantId !== v.id && <span className="absolute -top-1.5 right-1 size-2 rounded-full bg-sale" aria-hidden />}
                </button>
              );
            })}
          </div>
          {sizeError && (
            <p className="mt-2 text-sm font-medium text-sale" role="alert">
              Choose a size to continue.
            </p>
          )}
          {selected && selected.stock > 0 && selected.stock <= 3 && (
            <p className="mt-2 text-sm font-medium text-sale">Only {selected.stock} left in {selected.size}.</p>
          )}
        </fieldset>
      )}

      {selected && selected.stock <= 0 ? (
        <NotifyMe variantId={selected.id} size={selected.size} />
      ) : (
        <div className="space-y-3">
          <div className="flex gap-3">
            <QuantityStepper value={qty} max={selected?.stock ?? 10} onChange={setQty} size="md" />
            <Button size="lg" className="h-11 flex-1" onClick={() => add(false)} loading={busy === 'add'}>
              Add to bag
            </Button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className="grid size-11 shrink-0 place-items-center rounded-sm border border-line hover:border-ink"
            >
              <Heart className={cn('size-5', saved && 'animate-pop fill-sale text-sale')} strokeWidth={1.75} />
            </button>
          </div>
          <Button variant="outline" size="lg" className="h-11 w-full" onClick={() => add(true)} loading={busy === 'buy'}>
            Buy now
          </Button>
        </div>
      )}

      <div className="rounded-xs border border-line">
        <div className="flex items-start gap-3 p-4">
          <Truck className="mt-0.5 size-5 shrink-0 text-adire" strokeWidth={1.75} />
          <div className="text-sm">
            <p>
              Delivery to{' '}
              <label className="sr-only" htmlFor="pdp-state">Delivery state</label>
              <select id="pdp-state" value={state} onChange={(e) => setState(e.target.value)} className="rounded-xs border-b border-dashed border-ink bg-transparent font-semibold outline-none">
                {NIGERIAN_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              : <b>{deliveryEstimate('standard', state)}</b>
            </p>
            <p className="mt-1 text-ink-soft">
              {product.price >= FREE_SHIPPING_THRESHOLD ? 'Free standard delivery on this item.' : `Free standard delivery over ${formatNaira(FREE_SHIPPING_THRESHOLD)}.`} Pay on delivery available.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <button type="button" onClick={() => toggleCompare(product.id)} className="flex items-center gap-1.5 text-ink-soft hover:text-ink" aria-pressed={comparing}>
          <GitCompareArrows className="size-4" /> {comparing ? 'Added to compare' : 'Compare'}
        </button>
        <button type="button" onClick={share} className="flex items-center gap-1.5 text-ink-soft hover:text-ink">
          <Share2 className="size-4" /> Share
        </button>
      </div>

      <Modal open={guideOpen} onOpenChange={setGuideOpen} title="Size guide">
        <SizeGuide category={product.categorySlug} />
      </Modal>
    </div>
  );
}

function NotifyMe({ variantId, size }: { variantId: string; size: string }) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  if (done)
    return (
      <p className="rounded-xs bg-ok-wash p-4 text-sm text-ok" role="status">
        We’ll email you as soon as {size} is back.
      </p>
    );
  return (
    <form
      className="rounded-xs bg-mist p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const res = await requestStockAlert({ email, variantId });
        setPending(false);
        if (res.ok) setDone(true);
        else toast.error(res.error);
      }}
    >
      <p className="flex items-center gap-2 text-sm font-semibold">
        <BellRing className="size-4" /> {size} is sold out
      </p>
      <p className="mt-1 text-sm text-ink-soft">Leave your email and we’ll tell you when it’s back.</p>
      <div className="mt-3 flex gap-2">
        <label htmlFor="notify-email" className="sr-only">Email address</label>
        <input id="notify-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field h-11 flex-1" autoComplete="email" />
        <Button type="submit" variant="ink" loading={pending}>
          Notify me
        </Button>
      </div>
    </form>
  );
}

function SizeGuide({ category }: { category: string }) {
  if (category === 'shoes')
    return (
      <Table
        head={['EU', 'UK', 'US (women)', 'US (men)', 'Foot length']}
        rows={[
          ['37', '4', '6.5', '—', '23.5 cm'],
          ['38', '5', '7.5', '—', '24 cm'],
          ['39', '6', '8.5', '6.5', '25 cm'],
          ['40', '6.5', '9', '7', '25.5 cm'],
          ['41', '7.5', '10', '8', '26 cm'],
          ['42', '8', '—', '9', '27 cm'],
          ['43', '9', '—', '10', '27.5 cm'],
          ['44', '9.5', '—', '10.5', '28 cm'],
          ['45', '10.5', '—', '11.5', '29 cm'],
        ]}
        note="Between sizes? Go up for boots and down for open shoes."
      />
    );
  if (category === 'kids')
    return (
      <Table
        head={['Size', 'Height', 'Chest', 'Waist']}
        rows={[
          ['2–3Y', '92–98 cm', '53 cm', '51 cm'],
          ['4–5Y', '104–110 cm', '57 cm', '53 cm'],
          ['6–7Y', '116–122 cm', '61 cm', '55 cm'],
          ['8–9Y', '128–134 cm', '66 cm', '58 cm'],
        ]}
        note="Measure over light clothing. If your child is between sizes, choose the larger one."
      />
    );
  return (
    <Table
      head={['Size', 'UK', 'Chest / bust', 'Waist', 'Hip']}
      rows={[
        ['XS', '6', '80–84 cm', '62–66 cm', '86–90 cm'],
        ['S', '8–10', '85–90 cm', '67–72 cm', '91–96 cm'],
        ['M', '12', '91–96 cm', '73–78 cm', '97–102 cm'],
        ['L', '14–16', '97–104 cm', '79–86 cm', '103–110 cm'],
        ['XL', '18', '105–112 cm', '87–94 cm', '111–118 cm'],
      ]}
      note="Measure around the fullest part of your chest and hips, and the narrowest part of your waist."
    />
  );
}

function Table({ head, rows, note }: { head: string[]; rows: string[][]; note: string }) {
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular">
          <thead>
            <tr className="border-b border-ink">
              {head.map((h) => (
                <th key={h} scope="col" className="py-2 pr-4 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-line">
                {r.map((c, i) => (i === 0 ? <th key={i} scope="row" className="py-2.5 pr-4 font-semibold">{c}</th> : <td key={i} className="py-2.5 pr-4">{c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-ink-soft">{note}</p>
    </div>
  );
}
