import Link from 'next/link';
import { cn, formatDateTime } from '@/lib/format';
import { requireAdmin } from '@/lib/session';
import { getDeliveriesForAdmin, getDeliveryStatusCounts } from '@/server/delivery';
import { PageHeader, td, th } from '../ui';

export const metadata = { title: 'Deliveries' };

const DELIVERY_STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  failed: 'Failed',
};

function DeliveryStatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        status === 'delivered'
          ? 'bg-ok-wash text-ok'
          : status === 'failed'
            ? 'bg-sale/10 text-sale'
            : status === 'pending'
              ? 'bg-mist-deep text-ink-soft'
              : status === 'out_for_delivery'
                ? 'bg-danfo/25 text-night'
                : 'bg-adire-wash text-adire'
      )}
    >
      {DELIVERY_STATUS_LABEL[status] ?? status}
    </span>
  );
}

export default async function AdminDeliveries(props: PageProps<'/admin/deliveries'>) {
  await requireAdmin();
  const sp = await props.searchParams;
  const status = typeof sp.status === 'string' ? sp.status : 'all';
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';

  const [deliveries, counts] = await Promise.all([
    getDeliveriesForAdmin({ status: status !== 'all' ? status : undefined, search: q }),
    getDeliveryStatusCounts(),
  ]);

  const count = (s: string) =>
    s === 'all'
      ? counts.reduce((acc, c) => acc + c.count, 0)
      : counts.find((c) => c.status === s)?.count ?? 0;

  const statuses = ['all', 'pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'];

  return (
    <div>
      <PageHeader title="Deliveries">
        <Link
          href="/admin/deliveries/create"
          className="rounded-sm bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-night"
        >
          Create Delivery
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {statuses.map((s) => (
            <Link
              key={s}
              href={s === 'all' ? '/admin/deliveries' : `/admin/deliveries?status=${s}`}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm whitespace-nowrap',
                status === s ? 'bg-ink text-paper' : 'bg-paper hover:bg-mist-deep'
              )}
            >
              {DELIVERY_STATUS_LABEL[s] ?? s.charAt(0).toUpperCase() + s.slice(1)}{' '}
              <span className="text-xs opacity-60 tabular">{count(s)}</span>
            </Link>
          ))}
        </div>
        <form className="sm:ml-auto">
          {status !== 'all' && <input type="hidden" name="status" value={status} />}
          <label htmlFor="dq" className="sr-only">
            Search deliveries
          </label>
          <input
            id="dq"
            name="q"
            defaultValue={q}
            placeholder="Tracking number, courier, or order"
            className="field h-9 w-full text-sm sm:w-72"
          />
        </form>
      </div>

      <div className="mb-4 overflow-x-auto rounded-sm border border-line bg-paper shadow-sm">
        <div className="text-xs text-ink-faint px-3 py-2 border-b border-line sm:hidden">Swipe to see more →</div>
        <table className="w-full min-w-[1000px] text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className={th}>Tracking #</th>
              <th className={th}>Order</th>
              <th className={th}>Customer</th>
              <th className={th}>Courier</th>
              <th className={th}>Status</th>
              <th className={th}>Created</th>
              <th className={th}>ETA</th>
              <th className={cn(th, 'text-right')}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {deliveries.map((d) => (
              <tr key={d.id} className="hover:bg-mist/60">
                <td className={td}>
                  <Link
                    href={`/admin/deliveries/${d.id}`}
                    className="font-mono font-semibold hover:underline"
                  >
                    {d.trackingNumber}
                  </Link>
                </td>
                <td className={td}>
                  <Link href={`/admin/orders/${d.orderId}`} className="hover:underline">
                    {d.orderNumber}
                  </Link>
                </td>
                <td className={td}>
                  {d.customerName}
                  <br />
                  <span className="text-xs text-ink-soft">{d.customerPhone}</span>
                </td>
                <td className={td}>
                  {d.courierName ? (
                    <>
                      {d.courierName}
                      <br />
                      <span className="text-xs text-ink-soft">
                        {d.courierPhone}
                        {d.courierVehicle && ` • ${d.courierVehicle}`}
                      </span>
                    </>
                  ) : (
                    <span className="text-ink-faint">Not assigned</span>
                  )}
                </td>
                <td className={td}>
                  <DeliveryStatusPill status={d.status} />
                </td>
                <td className={cn(td, 'text-ink-soft')}>{formatDateTime(d.createdAt)}</td>
                <td className={cn(td, 'text-ink-soft')}>
                  {d.estimatedDeliveryTime
                    ? formatDateTime(d.estimatedDeliveryTime)
                    : d.actualDeliveryTime
                      ? formatDateTime(d.actualDeliveryTime)
                      : '—'}
                </td>
                <td className={cn(td, 'text-right')}>
                  <Link
                    href={`/admin/deliveries/${d.id}`}
                    className="text-adire hover:underline font-semibold"
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
            {deliveries.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-ink-soft">
                  {q
                    ? 'No deliveries match your search.'
                    : status === 'all'
                      ? 'No deliveries yet. Create one from an order.'
                      : `No ${DELIVERY_STATUS_LABEL[status]?.toLowerCase() || status} deliveries.`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
