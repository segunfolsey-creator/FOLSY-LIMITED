import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { bannedIp, order, orderEvent } from '@/db/schema';
import { formatDateTime, formatNaira } from '@/lib/format';
import { ORDER_STATUS_LABEL, PAYMENT_LABEL } from '@/lib/pricing';
import { DELIVERY_OPTIONS } from '@/lib/shipping';
import { Panel, StatusPill } from '../../ui';
import { StatusForm } from './status-form';
import { IpSecurityPanel } from './ip-security-panel';

export const metadata = { title: 'Order' };

export default async function AdminOrder(props: PageProps<'/admin/orders/[id]'>) {
  const { id } = await props.params;
  const o = await db.query.order.findFirst({ where: eq(order.id, id), with: { items: true, events: { orderBy: [asc(orderEvent.createdAt)] } } });
  if (!o) notFound();
  const a = o.shippingAddress;
  const ban = o.ip
    ? await db.select().from(bannedIp).where(eq(bannedIp.ip, o.ip)).limit(1).then((r) => r[0] ?? null)
    : null;
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        <Link href="/admin/orders" className="text-sm text-ink-soft hover:underline">Orders</Link>
        <h1 className="text-2xl font-extrabold font-wide sm:text-3xl">{o.number}</h1>
        <StatusPill status={o.status} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="Items">
            <ul className="divide-y divide-line">
              {o.items.map((it) => (
                <li key={it.id} className="flex gap-4 py-3 text-sm">
                  <span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-xs bg-mist">{it.image && <Image src={it.image} alt="" fill sizes="48px" className="object-cover" />}</span>
                  <span className="flex-1"><span className="font-medium">{it.name}</span><br /><span className="text-ink-soft">{it.color} / {it.size} × {it.quantity}</span></span>
                  <span className="font-semibold tabular">{formatNaira(it.unitPrice * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 ml-auto max-w-xs space-y-1.5 text-sm tabular">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between"><dt>Discount ({o.couponCode})</dt><dd>−{formatNaira(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{formatNaira(o.shippingFee)}</dd></div>
              <div className="flex justify-between border-t border-line pt-1.5 font-bold"><dt>Total</dt><dd>{formatNaira(o.total)}</dd></div>
            </dl>
          </Panel>
          <Panel title="History">
            <ol className="space-y-3 text-sm">
              {o.events.map((e) => (
                <li key={e.id} className="flex gap-4">
                  <span className="w-32 shrink-0 text-ink-faint">{formatDateTime(e.createdAt)}</span>
                  <span><b>{ORDER_STATUS_LABEL[e.status]}</b>{e.note && <span className="text-ink-soft"> — {e.note}</span>}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Update status"><StatusForm orderId={o.id} current={o.status} /></Panel>
          <Panel title="Customer">
            <p className="text-sm">{a.fullName}<br /><a href={`mailto:${o.email}`} className="text-adire hover:underline">{o.email}</a><br /><a href={`tel:${a.phone}`} className="text-adire hover:underline">{a.phone}</a></p>
            <p className="mt-3 text-sm text-ink-soft">{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state}</p>
            {o.note && <p className="mt-3 rounded-xs bg-mist p-3 text-sm"><b>Note:</b> {o.note}</p>}
          </Panel>
          <Panel title="Payment & delivery">
            <p className="text-sm">{PAYMENT_LABEL[o.paymentMethod]} — <b>{o.paymentStatus}</b></p>
            {o.paymentReference && <p className="text-xs text-ink-soft">Ref: {o.paymentReference}</p>}
            <p className="mt-2 text-sm">{DELIVERY_OPTIONS.find((d) => d.id === o.deliveryMethod)?.label}</p>
          </Panel>
          <IpSecurityPanel
            ip={o.ip ?? null}
            fraudScore={o.fraudScore ?? null}
            orderNumber={o.number}
            ban={ban ? { id: ban.id, reason: ban.reason, expiresAt: ban.expiresAt?.toISOString() ?? null } : null}
          />
        </div>
      </div>
    </div>
  );
}
