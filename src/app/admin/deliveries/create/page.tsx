import Link from 'next/link';
import { redirect } from 'next/navigation';
import { formatDateTime } from '@/lib/format';
import { requireAdmin } from '@/lib/session';
import { getOrdersNeedingDelivery } from '@/server/delivery';
import { PageHeader, Panel, td, th } from '../../ui';
import { createDeliveryAction } from './actions';

export const metadata = { title: 'Create Delivery' };

export default async function CreateDeliveryPage() {
  await requireAdmin();
  const orders = await getOrdersNeedingDelivery();

  async function handleCreate(formData: FormData) {
    'use server';
    const orderId = formData.get('orderId') as string;
    if (!orderId) return;

    const result = await createDeliveryAction(orderId);
    if (result.ok) {
      redirect(`/admin/deliveries/${result.deliveryId}`);
    }
  }

  return (
    <div>
      <PageHeader title="Create Delivery">
        <Link
          href="/admin/deliveries"
          className="rounded-sm border border-line px-4 py-2 text-sm font-semibold hover:bg-mist"
        >
          Back to Deliveries
        </Link>
      </PageHeader>

      <Panel>
        <h2 className="mb-4 text-lg font-bold">Orders Ready for Delivery</h2>
        <p className="mb-6 text-sm text-ink-soft">
          These orders are confirmed/processing/shipped but don't have delivery tracking yet.
          Select an order to create delivery tracking.
        </p>

        {orders.length === 0 ? (
          <div className="rounded-sm border border-line bg-mist/40 p-6 text-center">
            <p className="text-ink-soft">
              No orders available for delivery tracking at the moment.
            </p>
            <Link
              href="/admin/orders"
              className="mt-3 inline-block text-sm font-semibold text-adire hover:underline"
            >
              View all orders
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-sm border border-line">
            <table className="w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Order</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Delivery Address</th>
                  <th className={th}>Status</th>
                  <th className={th}>Date</th>
                  <th className={th}>Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-mist/60">
                    <td className={td}>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-semibold hover:underline"
                      >
                        {order.number}
                      </Link>
                    </td>
                    <td className={td}>{order.customerName}</td>
                    <td className={td}>
                      <span className="text-xs text-ink-soft">{order.deliveryAddress}</span>
                    </td>
                    <td className={td}>
                      <span className="rounded-full bg-adire-wash px-2 py-0.5 text-xs font-semibold text-adire">
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className={td}>{formatDateTime(order.createdAt)}</td>
                    <td className={td}>
                      <form action={handleCreate}>
                        <input type="hidden" name="orderId" value={order.id} />
                        <button
                          type="submit"
                          className="rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-paper hover:bg-night"
                        >
                          Create Delivery
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
