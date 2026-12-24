import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDateTime, formatNaira } from '@/lib/format';
import { requireAdmin } from '@/lib/session';
import { getDeliveryById } from '@/server/delivery';
import { PageHeader, Panel } from '../../ui';
import { AssignCourierForm } from './assign-courier-form';
import { UpdateLocationForm } from './update-location-form';
import { UpdateStatusForm } from './update-status-form';
import { DeliveryMap } from '@/components/tracking/delivery-map';
import type { DeliveryLocation } from '@/db/schema';

export const metadata = { title: 'Manage Delivery' };

const DELIVERY_STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  failed: 'Failed',
};

export default async function DeliveryDetailPage(
  props: PageProps<'/admin/deliveries/[id]'>
) {
  await requireAdmin();
  const params = await props.params;
  const delivery = await getDeliveryById(params.id);

  if (!delivery) {
    notFound();
  }

  const order = delivery.order;
  const locationHistory = delivery.locationHistory || [];

  return (
    <div>
      <PageHeader title={`Delivery: ${delivery.trackingNumber}`}>
        <Link
          href="/admin/deliveries"
          className="rounded-sm border border-line px-4 py-2 text-sm font-semibold hover:bg-mist"
        >
          Back to Deliveries
        </Link>
        <Link
          href={`/track?q=${delivery.trackingNumber}`}
          target="_blank"
          className="rounded-sm border border-line px-4 py-2 text-sm font-semibold hover:bg-mist"
        >
          Customer View
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Main content */}
        <div className="space-y-6">
          {/* Map */}
          {delivery.currentLocation && (
            <Panel title="Live Location">
              <DeliveryMap
                currentLocation={delivery.currentLocation as any}
                destination={(delivery.dropoffLocation as any) || { city: order.shippingAddress.city, state: order.shippingAddress.state }}
                locationHistory={locationHistory.map((h) => ({ location: h.location as any }))}
              />
            </Panel>
          )}

          {/* Order Details */}
          <Panel title="Order Details">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Order Number</span>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="font-semibold hover:underline"
                >
                  {order.number}
                </Link>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Customer</span>
                <span className="font-semibold">{order.shippingAddress.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Phone</span>
                <span>{order.shippingAddress.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Email</span>
                <span>{order.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Total</span>
                <span className="font-semibold tabular">{formatNaira(order.total)}</span>
              </div>
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <p className="mb-2 text-xs font-semibold text-ink-soft">Delivery Address</p>
              <p className="text-sm">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 && (
                  <>
                    <br />
                    {order.shippingAddress.line2}
                  </>
                )}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state}
              </p>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-2 text-xs font-semibold text-ink-soft">Items</p>
                <ul className="space-y-2 text-sm">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.name} ({item.color} / {item.size}) × {item.quantity}
                      </span>
                      <span className="tabular">{formatNaira(item.unitPrice * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          {/* Location History */}
          {locationHistory.length > 0 && (
            <Panel title="Location History">
              <div className="space-y-3">
                {locationHistory.map((history) => {
                  const loc = history.location as DeliveryLocation;
                  return (
                    <div key={history.id} className="flex gap-3 text-sm">
                      <div className="flex-shrink-0 text-ink-soft">
                        {formatDateTime(new Date(history.createdAt))}
                      </div>
                      <div className="flex-1">
                        <p className="font-mono text-xs text-ink-soft">
                          {loc.latitude.toFixed(6)}, {loc.longitude.toFixed(6)}
                        </p>
                        {loc.address && (
                          <p className="mt-1 text-ink-soft">{loc.address}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Panel title="Delivery Status">
            <div className="mb-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Current Status</span>
                <span className="font-semibold">
                  {DELIVERY_STATUS_LABEL[delivery.status] ?? delivery.status}
                </span>
              </div>
              {delivery.estimatedDeliveryTime && (
                <div className="flex justify-between">
                  <span className="text-ink-soft">Estimated Delivery</span>
                  <span>{formatDateTime(delivery.estimatedDeliveryTime)}</span>
                </div>
              )}
              {delivery.actualDeliveryTime && (
                <div className="flex justify-between">
                  <span className="text-ink-soft">Delivered At</span>
                  <span className="text-ok font-semibold">
                    {formatDateTime(delivery.actualDeliveryTime)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-soft">Created</span>
                <span>{formatDateTime(delivery.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Last Updated</span>
                <span>{formatDateTime(delivery.updatedAt)}</span>
              </div>
            </div>

            <UpdateStatusForm deliveryId={delivery.id} currentStatus={delivery.status} />

            {delivery.notes && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-1 text-xs font-semibold text-ink-soft">Notes</p>
                <p className="text-sm text-ink-soft">{delivery.notes}</p>
              </div>
            )}
          </Panel>

          {/* Courier */}
          <Panel title="Courier Details">
            {delivery.courierName ? (
              <div className="mb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-ink-soft">Name</span>
                  <span className="font-semibold">{delivery.courierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-soft">Phone</span>
                  <span>{delivery.courierPhone}</span>
                </div>
                {delivery.courierVehicle && (
                  <div className="flex justify-between">
                    <span className="text-ink-soft">Vehicle</span>
                    <span>{delivery.courierVehicle}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="mb-4 text-sm text-ink-soft">No courier assigned yet.</p>
            )}

            <AssignCourierForm
              deliveryId={delivery.id}
              currentCourier={
                delivery.courierName
                  ? {
                      name: delivery.courierName,
                      phone: delivery.courierPhone || '',
                      vehicle: delivery.courierVehicle || undefined,
                    }
                  : undefined
              }
            />
          </Panel>

          {/* Update Location */}
          <Panel title="Update Location">
            <UpdateLocationForm
              deliveryId={delivery.id}
              currentLocation={delivery.currentLocation as DeliveryLocation | undefined}
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}
