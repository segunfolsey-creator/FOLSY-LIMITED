import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, CircleAlert } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { CustomerLocationShare } from '@/components/tracking/customer-location-share';
import { features } from '@/lib/config';
import { cn, formatDate, formatDateTime, formatNaira } from '@/lib/format';
import { ORDER_STATUS_LABEL, PAYMENT_LABEL } from '@/lib/pricing';
import { DELIVERY_OPTIONS } from '@/lib/shipping';
import { getOrderForViewer } from '@/server/orders';
import { RetryPaymentButton } from './retry-payment';
import { OrderSuccessAnimation, OrderPaymentFailedAnimation } from './animations-client';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };

const STEPS = ['confirmed', 'processing', 'shipped', 'delivered'] as const;

export default async function OrderPage(props: PageProps<'/order/[number]'>) {
  const [{ number }, sp] = await Promise.all([props.params, props.searchParams]);
  const token = typeof sp.t === 'string' ? sp.t : undefined;
  const o = await getOrderForViewer(number, token);
  if (!o) notFound();

  const placed = sp.placed === '1';
  const payment = typeof sp.payment === 'string' ? sp.payment : null;
  // Flagged orders are held for fraud review: no self-serve payment until
  // Simon approves them, so the review gate cannot be bypassed.
  const unpaidOnline =
    o.paymentMethod === 'flutterwave' && o.paymentStatus !== 'paid' && o.status !== 'cancelled' && o.status !== 'flagged';
  const stepIndex = STEPS.indexOf(o.status as (typeof STEPS)[number]);
  const delivery = DELIVERY_OPTIONS.find((d) => d.id === o.deliveryMethod);
  const a = o.shippingAddress;

  return (
    <div className="container-x max-w-5xl pt-8">
      {placed && !unpaidOnline && <OrderSuccessAnimation orderNumber={o.number} />}
      {(payment === 'failed' || payment === 'cancelled') && <OrderPaymentFailedAnimation />}
      {placed && !unpaidOnline && o.status !== 'flagged' ? (
        <header className="overflow-hidden rounded-xs bg-night text-white">
          <div className="danfo-stripe h-3.5" aria-hidden />
          <div className="flex flex-col gap-6 p-8 sm:flex-row sm:items-center">
            <span className="grid size-16 shrink-0 animate-pop place-items-center rounded-full bg-danfo text-night">
              <Check className="size-8" strokeWidth={3} />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold font-wide sm:text-4xl">Thank you, {a.fullName.split(' ')[0]}</h1>
              <p className="mt-2 text-white/80">
                Order <b className="text-white">{o.number}</b> is confirmed. We’ve emailed a receipt to {o.email}.
              </p>
            </div>
          </div>
        </header>
      ) : o.status === 'flagged' ? (
        <header className="rounded-xs border border-line bg-mist p-6">
          <h1 className="text-3xl font-extrabold font-wide">We’ve received your order</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Order <b>{o.number}</b> is going through a quick security check. We’ll email {o.email} as soon as it’s
            confirmed — no action is needed from you. {o.paymentStatus === 'paid' ? 'Your payment is safe and will be refunded if the order is cancelled.' : 'You haven’t been charged.'}
          </p>
        </header>
      ) : (
        <header>
          <p className="text-sm text-ink-soft">Placed {formatDate(o.createdAt)}</p>
          <h1 className="mt-1 text-4xl font-extrabold font-wide">Order {o.number}</h1>
        </header>
      )}

      {unpaidOnline && (
        <div className="mt-6 flex flex-col gap-4 rounded-xs border border-sale/30 bg-sale/5 p-5 sm:flex-row sm:items-center">
          <CircleAlert className="size-6 shrink-0 text-sale" />
          <div className="flex-1">
            <p className="font-semibold">
              {payment === 'cancelled' ? 'Payment was cancelled.' : payment === 'failed' ? 'We couldn’t confirm your payment.' : 'This order is waiting for payment.'}
            </p>
            <p className="text-sm text-ink-soft">Your items are reserved for 24 hours. Nothing has been charged unless your bank shows a completed transaction.</p>
          </div>
          {features.flutterwave && token && <RetryPaymentButton number={o.number} token={token} />}
        </div>
      )}

      {/* Progress */}
      {o.status === 'cancelled' || o.status === 'refunded' ? (
        <p className="mt-8 rounded-xs bg-mist p-4 font-semibold">This order was {ORDER_STATUS_LABEL[o.status].toLowerCase()}.</p>
      ) : (
        <>
          <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Order progress">
            {STEPS.map((s, i) => {
              const done = stepIndex >= i;
              return (
                <li key={s} className="flex flex-col gap-2" aria-current={stepIndex === i ? 'step' : undefined}>
                  <span className={cn('h-1.5 rounded-full', done ? 'bg-adire' : 'bg-mist-deep')} />
                  <span className={cn('text-xs font-semibold sm:text-sm', done ? 'text-ink' : 'text-ink-faint')}>{ORDER_STATUS_LABEL[s]}</span>
                </li>
              );
            })}
          </ol>

          {/* Customer Location Sharing - Only show when order is shipped/out for delivery */}
          {(o.status === 'shipped' || o.status === 'out_for_delivery' || o.status === 'processing') && (
            <div className="mt-6">
              <CustomerLocationShare orderId={o.id} trackingNumber={o.number} />
            </div>
          )}
        </>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="items-h">
          <h2 id="items-h" className="text-lg font-bold">Items</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {o.items.map((it) => (
              <li key={it.id} className="flex gap-4 py-4">
                <Link href={`/product/${it.slug}`} className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xs bg-mist">
                  {it.image && <Image src={it.image} alt="" fill sizes="64px" className="object-cover" />}
                </Link>
                <div className="flex-1 text-sm">
                  <Link href={`/product/${it.slug}`} className="font-medium hover:underline">{it.name}</Link>
                  <p className="text-ink-soft">{it.color} / {it.size} / Qty {it.quantity}</p>
                </div>
                <p className="text-sm font-semibold tabular">{formatNaira(it.unitPrice * it.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 ml-auto max-w-xs space-y-2 text-sm tabular">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(o.subtotal)}</dd></div>
            {o.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount {o.couponCode && `(${o.couponCode})`}</dt><dd>−{formatNaira(o.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery</dt><dd>{o.shippingFee ? formatNaira(o.shippingFee) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total</dt><dd>{formatNaira(o.total)}</dd></div>
          </dl>
        </section>

        <aside className="space-y-6 text-sm">
          <div>
            <h2 className="font-bold">{o.deliveryMethod === 'pickup' ? 'Pickup' : 'Delivering to'}</h2>
            <p className="mt-1.5 leading-relaxed text-ink-soft">
              {a.fullName}<br />{a.line1}{a.line2 ? <>, {a.line2}</> : null}<br />{a.city}, {a.state}<br />{a.phone}
            </p>
            {delivery && <p className="mt-2">{delivery.label}</p>}
          </div>
          <div>
            <h2 className="font-bold">Payment</h2>
            <p className="mt-1.5 text-ink-soft">
              {PAYMENT_LABEL[o.paymentMethod]} — {o.paymentStatus === 'paid' ? 'paid' : o.paymentMethod === 'pay_on_delivery' ? `pay ${formatNaira(o.total)} on arrival` : 'not paid yet'}
            </p>
          </div>
          <div>
            <h2 className="font-bold">History</h2>
            <ol className="mt-2 space-y-3 border-l border-line pl-4">
              {o.events.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-adire" aria-hidden />
                  <p className="font-medium">{ORDER_STATUS_LABEL[e.status]}</p>
                  {e.note && <p className="text-ink-soft">{e.note}</p>}
                  <p className="text-xs text-ink-faint">{formatDateTime(e.createdAt)}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xs bg-mist p-4">
            <p className="font-semibold">Need help with this order?</p>
            <p className="mt-1 text-ink-soft">Quote <b>{o.number}</b> when you contact us.</p>
            <Link href="/help#contact" className="link mt-2 inline-block font-semibold">Contact support</Link>
          </div>
        </aside>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <ButtonLink href="/shop?sort=newest" variant="outline">Continue shopping</ButtonLink>
        <ButtonLink href="/account/orders" variant="ghost">All my orders</ButtonLink>
      </div>
    </div>
  );
}
