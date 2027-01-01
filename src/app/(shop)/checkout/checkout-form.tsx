'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { CreditCard, HandCoins, Lock } from 'lucide-react';
import { placeOrder, type CheckoutState } from '@/app/actions/checkout';
import { CouponField } from '@/components/cart/coupon-field';
import { LocationAutofill } from '@/components/checkout/location-autofill';
import { useShop } from '@/components/shop-provider';
import { Button } from '@/components/ui/button';
import { cn, formatNaira } from '@/lib/format';
import { orderTotals } from '@/lib/pricing';
import { DELIVERY_OPTIONS, deliveryEstimate, deliveryFee, NIGERIAN_STATES, type DeliveryMethod } from '@/lib/shipping';

type SavedAddress = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; state: string };

export function CheckoutForm({
  user,
  addresses,
  onlinePayment,
}: {
  user: { name: string; email: string; phone: string } | null;
  addresses: SavedAddress[];
  onlinePayment: boolean;
}) {
  const { cart } = useShop();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);
  const [selectedId, setSelectedId] = useState<string | 'new'>(addresses[0]?.id ?? 'new');
  const saved = addresses.find((a) => a.id === selectedId);
  const [form, setForm] = useState({
    fullName: saved?.fullName ?? user?.name ?? '',
    phone: saved?.phone ?? user?.phone ?? '',
    line1: saved?.line1 ?? '',
    line2: saved?.line2 ?? '',
    city: saved?.city ?? '',
    state: saved?.state ?? 'Lagos',
  });
  const [method, setMethod] = useState<DeliveryMethod>('doorstep');
  const [distanceKm, setDistanceKm] = useState<string>(''); // Distance in kilometers
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<'flutterwave'>('flutterwave');
  const err = state?.fieldErrors ?? {};

  const pick = (a: SavedAddress | null) => {
    setSelectedId(a?.id ?? 'new');
    setForm(a ? { fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state } : { fullName: user?.name ?? '', phone: user?.phone ?? '', line1: '', line2: '', city: '', state: 'Lagos' });
  };

  // Parse distance as number, default to 0 for pickup
  const parsedDistance = method === 'pickup' ? 0 : parseFloat(distanceKm) || 0;

  const totals = orderTotals({
    subtotal: cart.subtotal,
    discount: cart.coupon?.discount ?? 0,
    deliveryFee: deliveryFee(method, parsedDistance),
  });

  const field = (name: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={`co-${name}`}>{label}</label>
      <input
        id={`co-${name}`}
        name={name}
        value={form[name]}
        onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
        className="field"
        aria-invalid={Boolean(err[name])}
        aria-describedby={err[name] ? `co-${name}-err` : undefined}
        {...props}
      />
      {err[name] && <p id={`co-${name}-err`} className="mt-1 text-sm text-sale">{err[name]}</p>}
    </div>
  );

  const section = 'border-b border-line pb-6 sm:pb-8';
  const heading = 'mb-4 sm:mb-5 flex items-center gap-2.5 sm:gap-3 text-lg sm:text-xl font-bold font-semiwide';
  const step = 'grid size-6 sm:size-7 place-items-center rounded-full bg-ink text-xs sm:text-sm text-paper tabular shrink-0';

  return (
    <form action={action} className="mt-6 sm:mt-8 grid gap-8 lg:gap-10 lg:grid-cols-[1fr_400px]" noValidate>
      <div className="space-y-6 sm:space-y-8">
        <section className={section} aria-labelledby="co-contact">
          <h2 id="co-contact" className={heading}><span className={step}>1</span> Contact</h2>
          {user ? (
            <p className="text-sm">
              Signed in as <b>{user.email}</b>. Order updates go to this address.
            </p>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="label" htmlFor="co-email">Email</label>
                <input id="co-email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="field" aria-invalid={Boolean(err.email)} placeholder="For your receipt and delivery updates" />
                {err.email && <p className="mt-1 text-sm text-sale">{err.email}</p>}
              </div>
              <p className="text-sm text-ink-soft">
                Have an account? <Link href="/login?next=/checkout" className="link font-semibold text-ink">Sign in</Link> for faster checkout.
              </p>
            </div>
          )}
        </section>

        <section className={section} aria-labelledby="co-address">
          <div className="mb-4 sm:mb-5">
            <div className="flex items-center justify-between gap-3 mb-3 sm:mb-0">
              <h2 id="co-address" className={heading}><span className={step}>2</span> Delivery address</h2>
              <div className="shrink-0">
                <LocationAutofill 
                  onLocationFound={(data) => {
                    setForm((f) => ({ ...f, ...data }));
                    setSelectedId('new');
                  }} 
                />
              </div>
            </div>
          </div>
          {addresses.length > 0 && (
            <div className="mb-5 grid gap-2">
              {addresses.map((a) => (
                <button key={a.id} type="button" onClick={() => pick(a)} aria-pressed={selectedId === a.id} className={cn('rounded-sm border p-3 sm:p-3.5 text-left text-sm transition', selectedId === a.id ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink-faint')}>
                  <span className="font-semibold">{a.label}</span>
                  <span className="mt-1 block text-ink-soft text-xs sm:text-sm line-clamp-2">{a.fullName}, {a.line1}, {a.city}, {a.state}</span>
                </button>
              ))}
              <button type="button" onClick={() => pick(null)} aria-pressed={selectedId === 'new'} className={cn('rounded-sm border border-dashed p-3 sm:p-3.5 text-left text-sm font-semibold', selectedId === 'new' ? 'border-ink' : 'border-line hover:border-ink-faint')}>
                + Use a new address
              </button>
            </div>
          )}
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2">
            {field('fullName', 'Full name', { autoComplete: 'name', required: true })}
            {field('phone', 'Phone number', { autoComplete: 'tel', inputMode: 'tel', required: true, placeholder: '0803 123 4567' })}
            <div className="sm:col-span-2">{field('line1', 'Street address', { autoComplete: 'address-line1', required: true, placeholder: 'House number and street' })}</div>
            <div className="sm:col-span-2">{field('line2', 'Landmark or apartment (optional)', { autoComplete: 'address-line2', placeholder: 'e.g. Opposite Mega Plaza' })}</div>
            {field('city', 'City or area', { autoComplete: 'address-level2', required: true, placeholder: 'e.g. Lekki Phase 1' })}
            <div>
              <label className="label" htmlFor="co-state">State</label>
              <select id="co-state" name="state" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} className="field" autoComplete="address-level1">
                {NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {user && selectedId === 'new' && (
            <label className="mt-4 flex items-center gap-2.5 text-sm">
              <input type="checkbox" name="saveAddress" defaultChecked className="size-4 accent-[var(--color-adire)]" />
              Save this address to my account
            </label>
          )}
        </section>

        <section className={section} aria-labelledby="co-delivery">
          <h2 id="co-delivery" className={heading}><span className={step}>3</span> Delivery</h2>
          <div className="space-y-2" role="radiogroup" aria-labelledby="co-delivery">
            {DELIVERY_OPTIONS.map((o) => {
              const fee = o.requiresDistance && parsedDistance > 0 ? deliveryFee(o.id, parsedDistance) : 0;
              const isSelected = method === o.id;
              
              return (
                <label key={o.id} className={cn('flex cursor-pointer items-start gap-3 sm:gap-4 rounded-sm border p-3 sm:p-4 transition', isSelected ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink-faint')}>
                  <input 
                    type="radio" 
                    name="deliveryMethod" 
                    value={o.id} 
                    checked={isSelected} 
                    onChange={() => {
                      setMethod(o.id);
                      if (o.id === 'pickup') setDistanceKm(''); // Clear distance for pickup
                    }} 
                    className="mt-0.5 size-4 accent-[var(--color-adire)] shrink-0" 
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-sm sm:text-base">{o.label}</span>
                    <span className="block text-xs sm:text-sm text-ink-soft mt-0.5">
                      {o.description}. {o.id === 'pickup' ? 'Collect' : 'Arrives'} {deliveryEstimate(o.id)}.
                    </span>
                  </span>
                  <span className={cn('text-sm font-semibold tabular shrink-0')}>
                    {o.id === 'pickup' ? 'Free' : parsedDistance > 0 ? formatNaira(fee) : '—'}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Distance Input - Show for doorstep and dropoff only */}
          {(method === 'doorstep' || method === 'dropoff') && (
            <div className="mt-4 rounded-sm border border-adire/20 bg-adire/5 p-4">
              <label className="label" htmlFor="co-distance">
                Distance from store (km) *
              </label>
              <input
                id="co-distance"
                name="deliveryDistance"
                type="number"
                min="0"
                step="0.1"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="field"
                placeholder="e.g., 5.5"
                required
                aria-invalid={Boolean(err.deliveryDistance)}
                aria-describedby="co-distance-help"
              />
              <p id="co-distance-help" className="mt-1.5 text-2xs sm:text-xs text-ink-soft">
                💡 Enter the distance in kilometers. Minimum 1km = ₦700 (₦350/km, rounded up).
                {parsedDistance > 0 && (
                  <span className="block mt-1 font-semibold text-adire">
                    Delivery fee: {formatNaira(deliveryFee(method, parsedDistance))} for {Math.max(1, Math.ceil(parsedDistance))}km
                  </span>
                )}
              </p>
              {err.deliveryDistance && <p className="mt-1 text-sm text-sale">{err.deliveryDistance}</p>}
              {method === 'dropoff' && (
                <p className="mt-2 text-2xs sm:text-xs text-ink-soft bg-paper border border-line rounded-sm p-2">
                  📍 <strong>Drop-off point delivery:</strong> Contact us via WhatsApp (+234 803 968 4563) to agree on a convenient pick-up location near you.
                </p>
              )}
            </div>
          )}

          <div className="mt-3 sm:mt-4">
            <label className="label" htmlFor="co-note">Delivery instructions (optional)</label>
            <textarea id="co-note" name="note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} className="field text-sm" placeholder="Gate code, best time to call, etc." />
          </div>
        </section>

        <section aria-labelledby="co-pay">
          <h2 id="co-pay" className={heading}><span className={step}>4</span> Payment</h2>
          <div className="space-y-2" role="radiogroup" aria-labelledby="co-pay">
            {onlinePayment && (
              <PayOption id="flutterwave" checked={payment === 'flutterwave'} onChange={setPayment} icon={CreditCard} title="Card, bank transfer or USSD" body="You'll pay securely on Flutterwave's page, then come straight back here." />
            )}
          </div>
          {err.paymentMethod && <p className="mt-2 text-sm text-sale">{err.paymentMethod}</p>}
        </section>
      </div>

      <aside className="h-fit rounded-xs bg-mist p-4 sm:p-6 lg:sticky lg:top-32" aria-label="Order summary">
        <h2 className="text-base sm:text-lg font-bold">Order summary</h2>
        <ul className="mt-3 sm:mt-4 max-h-72 space-y-3 sm:space-y-4 overflow-y-auto pr-1">
          {cart.items.map((l) => (
            <li key={l.id} className="flex gap-2.5 sm:gap-3">
              <span className="relative aspect-[4/5] w-12 sm:w-14 shrink-0 overflow-hidden rounded-xs bg-paper">
                {l.image && <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />}
                <span className="absolute -top-0 -right-0 grid size-5 place-items-center rounded-bl-xs bg-ink text-2xs font-bold text-paper">{l.quantity}</span>
              </span>
              <span className="min-w-0 flex-1 text-xs sm:text-sm">
                <span className="line-clamp-1 font-medium">{l.name}</span>
                <span className="text-2xs sm:text-xs text-ink-soft">{l.color} / {l.size}</span>
              </span>
              <span className="text-xs sm:text-sm font-semibold tabular">{formatNaira(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 sm:mt-5"><CouponField /></div>
        <dl className="mt-2 space-y-2 sm:space-y-2.5 border-t border-line pt-3 sm:pt-4 text-xs sm:text-sm tabular">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount</dt><dd>−{formatNaira(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{formatNaira(totals.shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2.5 sm:pt-3 text-base sm:text-lg font-bold"><dt>Total</dt><dd>{formatNaira(totals.total)}</dd></div>
        </dl>
        {state?.error && (
          <p className="mt-3 sm:mt-4 rounded-xs bg-sale/10 p-2.5 sm:p-3 text-xs sm:text-sm font-medium text-sale" role="alert">{state.error}</p>
        )}
        <Button type="submit" size="lg" className="mt-4 sm:mt-5 w-full" loading={pending}>
          {payment === 'flutterwave' ? `Pay ${formatNaira(totals.total)}` : 'Place order'}
        </Button>
        <p className="mt-2.5 sm:mt-3 flex items-center justify-center gap-1.5 text-2xs sm:text-xs text-ink-soft text-center">
          <Lock className="size-3 sm:size-3.5 shrink-0" /> By placing your order you agree to our <Link href="/terms" className="underline">terms of sale</Link>.
        </p>
      </aside>
    </form>
  );
}

function PayOption({
  id,
  checked,
  onChange,
  icon: Icon,
  title,
  body,
}: {
  id: 'flutterwave';
  checked: boolean;
  onChange: (v: 'flutterwave') => void;
  icon: typeof CreditCard;
  title: string;
  body: string;
}) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 sm:gap-4 rounded-sm border p-3 sm:p-4 transition', checked ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink-faint')}>
      <input type="radio" name="paymentMethod" value={id} checked={checked} onChange={() => onChange(id)} className="mt-0.5 size-4 accent-[var(--color-adire)] shrink-0" />
      <Icon className="size-5 text-adire shrink-0" strokeWidth={1.75} aria-hidden />
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-sm sm:text-base">{title}</span>
        <span className="block text-xs sm:text-sm text-ink-soft mt-0.5">{body}</span>
      </span>
    </label>
  );
}
