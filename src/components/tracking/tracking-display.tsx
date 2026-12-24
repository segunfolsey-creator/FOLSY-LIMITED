'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { MapPinIcon, PhoneIcon, TruckIcon, PackageIcon, CheckCircleIcon } from 'lucide-react';
import { DeliveryMap } from './delivery-map';

type Props = {
  tracking: any;
};

const statusColors: Record<string, string> = {
  pending: 'bg-gray-500',
  picked_up: 'bg-blue-500',
  in_transit: 'bg-purple-500',
  out_for_delivery: 'bg-orange-500',
  delivered: 'bg-green-500',
  failed: 'bg-red-500',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending Pickup',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  failed: 'Delivery Failed',
};

const statusIcons: Record<string, any> = {
  pending: PackageIcon,
  picked_up: TruckIcon,
  in_transit: TruckIcon,
  out_for_delivery: MapPinIcon,
  delivered: CheckCircleIcon,
  failed: PackageIcon,
};

export function TrackingDisplay({ tracking }: Props) {
  const StatusIcon = statusIcons[tracking.status] || PackageIcon;

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Tracking: {tracking.trackingNumber}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Order #{tracking.order.number}
            </p>
          </div>
          <Badge className={statusColors[tracking.status]}>
            <StatusIcon className="mr-2 h-4 w-4" />
            {statusLabels[tracking.status]}
          </Badge>
        </div>

        {tracking.estimatedDeliveryTime && tracking.status !== 'delivered' && (
          <div className="mt-4 rounded-lg bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">
              Estimated Delivery
            </p>
            <p className="mt-1 text-lg font-bold text-blue-900">
              {format(new Date(tracking.estimatedDeliveryTime), 'EEEE, MMMM d, yyyy - h:mm a')}
            </p>
          </div>
        )}

        {tracking.actualDeliveryTime && (
          <div className="mt-4 rounded-lg bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-900">
              Delivered
            </p>
            <p className="mt-1 text-lg font-bold text-green-900">
              {format(new Date(tracking.actualDeliveryTime), 'EEEE, MMMM d, yyyy - h:mm a')}
            </p>
          </div>
        )}
      </Card>

      {/* Map */}
      {tracking.currentLocation && tracking.status !== 'delivered' && (
        <Card className="overflow-hidden">
          <DeliveryMap
            currentLocation={tracking.currentLocation}
            destination={tracking.dropoffLocation || tracking.order.shippingAddress}
            locationHistory={tracking.locationHistory || []}
          />
        </Card>
      )}

      {/* Courier Info */}
      {tracking.courierName && (
        <Card className="p-6">
          <h3 className="mb-4 font-semibold">Courier Information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <TruckIcon className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Courier Name</p>
                <p className="font-medium">{tracking.courierName}</p>
              </div>
            </div>
            {tracking.courierPhone && (
              <div className="flex items-center gap-3">
                <PhoneIcon className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <a
                    href={`tel:${tracking.courierPhone}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {tracking.courierPhone}
                  </a>
                </div>
              </div>
            )}
            {tracking.courierVehicle && (
              <div className="flex items-center gap-3">
                <TruckIcon className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Vehicle</p>
                  <p className="font-medium">{tracking.courierVehicle}</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Delivery Timeline */}
      <Card className="p-6">
        <h3 className="mb-4 font-semibold">Delivery Status</h3>
        <div className="space-y-4">
          {[
            { status: 'pending', label: 'Order Confirmed' },
            { status: 'picked_up', label: 'Picked Up' },
            { status: 'in_transit', label: 'In Transit' },
            { status: 'out_for_delivery', label: 'Out for Delivery' },
            { status: 'delivered', label: 'Delivered' },
          ].map((step, index) => {
            const isComplete = getStatusIndex(tracking.status) >= getStatusIndex(step.status);
            const isCurrent = tracking.status === step.status;

            return (
              <div key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      isComplete
                        ? 'bg-green-500 text-white'
                        : 'border-2 border-gray-300 bg-white text-gray-300'
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircleIcon className="h-5 w-5" />
                    ) : (
                      <span className="text-sm font-semibold">{index + 1}</span>
                    )}
                  </div>
                  {index < 4 && (
                    <div
                      className={`w-0.5 flex-1 ${isComplete ? 'bg-green-500' : 'bg-gray-300'}`}
                      style={{ minHeight: '24px' }}
                    />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <p className={`font-medium ${isCurrent ? 'text-blue-600' : ''}`}>
                    {step.label}
                  </p>
                  {isCurrent && (
                    <p className="text-sm text-muted-foreground">Current status</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Location History */}
      {tracking.locationHistory && tracking.locationHistory.length > 0 && (
        <Card className="p-6">
          <h3 className="mb-4 font-semibold">Location History</h3>
          <div className="space-y-3">
            {tracking.locationHistory.map((loc: any, index: number) => (
              <div key={index} className="flex gap-3 text-sm">
                <MapPinIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                <div>
                  <p className="font-medium">{loc.location.address}</p>
                  <p className="text-muted-foreground">
                    {format(new Date(loc.createdAt), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Order Items */}
      <Card className="p-6">
        <h3 className="mb-4 font-semibold">Order Items</h3>
        <div className="space-y-3">
          {tracking.order.items.map((item: any) => (
            <div key={item.id} className="flex gap-4">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 rounded object-cover"
                />
              )}
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  {item.color} / {item.size} × {item.quantity}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function getStatusIndex(status: string): number {
  const statuses = ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'];
  return statuses.indexOf(status);
}
