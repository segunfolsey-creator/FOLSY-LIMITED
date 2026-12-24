import 'server-only';
import { and, asc, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { deliveryTracking, deliveryLocationHistory, order, orderEvent } from '@/db/schema';
import type { DeliveryLocation } from '@/db/schema';
import { 
  generateTrackingNumber, 
  updateDeliveryLocation, 
  updateDeliveryStatus, 
  assignCourier,
  geocodeAddress,
  calculateETA
} from '@/lib/tracking';

export type DeliveryWithOrder = Awaited<ReturnType<typeof getDeliveriesForAdmin>>[number];

/**
 * Get all deliveries for admin dashboard with filters
 */
export async function getDeliveriesForAdmin(params?: { 
  status?: string; 
  search?: string;
  limit?: number;
}) {
  const { status, search, limit = 100 } = params || {};
  
  const conds: SQL[] = [];
  if (status && status !== 'all') {
    conds.push(eq(deliveryTracking.status, status));
  }
  if (search) {
    conds.push(
      or(
        ilike(deliveryTracking.trackingNumber, `%${search}%`),
        ilike(deliveryTracking.courierName, `%${search}%`),
        ilike(order.number, `%${search}%`)
      )!
    );
  }

  const deliveries = await db
    .select({
      id: deliveryTracking.id,
      trackingNumber: deliveryTracking.trackingNumber,
      orderId: deliveryTracking.orderId,
      orderNumber: order.number,
      customerName: sql<string>`${order.shippingAddress}->>'fullName'`,
      customerPhone: sql<string>`${order.shippingAddress}->>'phone'`,
      deliveryAddress: sql<string>`CONCAT(
        ${order.shippingAddress}->>'line1', ', ',
        COALESCE(${order.shippingAddress}->>'line2' || ', ', ''),
        ${order.shippingAddress}->>'city', ', ',
        ${order.shippingAddress}->>'state'
      )`,
      courierName: deliveryTracking.courierName,
      courierPhone: deliveryTracking.courierPhone,
      courierVehicle: deliveryTracking.courierVehicle,
      status: deliveryTracking.status,
      currentLocation: deliveryTracking.currentLocation,
      estimatedDeliveryTime: deliveryTracking.estimatedDeliveryTime,
      actualDeliveryTime: deliveryTracking.actualDeliveryTime,
      createdAt: deliveryTracking.createdAt,
      updatedAt: deliveryTracking.updatedAt,
    })
    .from(deliveryTracking)
    .innerJoin(order, eq(deliveryTracking.orderId, order.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(deliveryTracking.createdAt))
    .limit(limit);

  return deliveries;
}

/**
 * Get delivery counts by status
 */
export async function getDeliveryStatusCounts() {
  const counts = await db
    .select({
      status: deliveryTracking.status,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(deliveryTracking)
    .groupBy(deliveryTracking.status);

  return counts;
}

/**
 * Get single delivery with full details
 */
export async function getDeliveryById(id: string) {
  const delivery = await db.query.deliveryTracking.findFirst({
    where: eq(deliveryTracking.id, id),
    with: {
      order: {
        with: {
          items: true,
          events: {
            orderBy: [asc(orderEvent.createdAt)],
          },
        },
      },
      locationHistory: {
        orderBy: [desc(deliveryLocationHistory.createdAt)],
        limit: 50,
      },
    },
  });

  return delivery;
}

/**
 * Create delivery tracking for an order
 */
export async function createDeliveryForOrder(orderId: string) {
  // Check if delivery already exists
  const existing = await db.query.deliveryTracking.findFirst({
    where: eq(deliveryTracking.orderId, orderId),
  });

  if (existing) {
    return { ok: false as const, reason: 'already_exists', delivery: existing };
  }

  // Get order details to set dropoff location
  const orderData = await db.query.order.findFirst({
    where: eq(order.id, orderId),
  });

  if (!orderData) {
    return { ok: false as const, reason: 'order_not_found' };
  }

  // Generate tracking number
  const trackingNumber = generateTrackingNumber();

  // Geocode delivery address
  const addressStr = `${orderData.shippingAddress.line1}, ${orderData.shippingAddress.line2 || ''}, ${orderData.shippingAddress.city}, ${orderData.shippingAddress.state}`.trim();
  const dropoffLocation = await geocodeAddress(addressStr);

  // Create delivery tracking
  const [newDelivery] = await db
    .insert(deliveryTracking)
    .values({
      orderId,
      trackingNumber,
      status: 'pending',
      dropoffLocation: dropoffLocation || undefined,
    })
    .returning();

  return { ok: true as const, delivery: newDelivery };
}

/**
 * Assign courier to a delivery
 */
export async function assignCourierToDelivery(
  deliveryId: string,
  courierData: {
    name: string;
    phone: string;
    vehicle?: string;
  }
) {
  await assignCourier(
    deliveryId,
    courierData.name,
    courierData.phone,
    courierData.vehicle
  );

  // Update status to picked_up if still pending
  const delivery = await db.query.deliveryTracking.findFirst({
    where: eq(deliveryTracking.id, deliveryId),
  });

  if (delivery?.status === 'pending') {
    await updateDeliveryStatus(deliveryId, 'picked_up');
  }

  return { ok: true as const };
}

/**
 * Update delivery location
 */
export async function updateDeliveryLocationAdmin(
  deliveryId: string,
  location: DeliveryLocation
) {
  await updateDeliveryLocation(deliveryId, location);

  // Update status to in_transit if still picked_up
  const delivery = await db.query.deliveryTracking.findFirst({
    where: eq(deliveryTracking.id, deliveryId),
    with: { order: true },
  });

  if (delivery?.status === 'picked_up') {
    await updateDeliveryStatus(deliveryId, 'in_transit');
  }

  // Calculate and update ETA if we have dropoff location
  if (delivery?.dropoffLocation) {
    const dropoff = delivery.dropoffLocation as DeliveryLocation;
    const eta = calculateETA(
      location.latitude,
      location.longitude,
      dropoff.latitude,
      dropoff.longitude
    );

    await db
      .update(deliveryTracking)
      .set({ estimatedDeliveryTime: eta })
      .where(eq(deliveryTracking.id, deliveryId));
  }

  return { ok: true as const };
}

/**
 * Update delivery status
 */
export async function changeDeliveryStatus(
  deliveryId: string,
  status: string,
  notes?: string
) {
  const actualDeliveryTime = status === 'delivered' ? new Date() : undefined;
  
  await db
    .update(deliveryTracking)
    .set({
      status,
      actualDeliveryTime,
      notes: notes || deliveryTracking.notes,
      updatedAt: new Date(),
    })
    .where(eq(deliveryTracking.id, deliveryId));

  // If delivered, update order status
  if (status === 'delivered') {
    const delivery = await db.query.deliveryTracking.findFirst({
      where: eq(deliveryTracking.id, deliveryId),
    });

    if (delivery) {
      await db
        .update(order)
        .set({ status: 'delivered' })
        .where(eq(order.id, delivery.orderId));
    }
  }

  return { ok: true as const };
}

/**
 * Delete delivery tracking (use with caution)
 */
export async function deleteDeliveryTracking(deliveryId: string) {
  await db
    .delete(deliveryTracking)
    .where(eq(deliveryTracking.id, deliveryId));

  return { ok: true as const };
}

/**
 * Get orders that are ready for delivery but don't have tracking yet
 */
export async function getOrdersNeedingDelivery() {
  const orders = await db
    .select({
      id: order.id,
      number: order.number,
      customerName: sql<string>`${order.shippingAddress}->>'fullName'`,
      deliveryAddress: sql<string>`CONCAT(
        ${order.shippingAddress}->>'line1', ', ',
        COALESCE(${order.shippingAddress}->>'line2' || ', ', ''),
        ${order.shippingAddress}->>'city', ', ',
        ${order.shippingAddress}->>'state'
      )`,
      status: order.status,
      createdAt: order.createdAt,
    })
    .from(order)
    .leftJoin(deliveryTracking, eq(order.id, deliveryTracking.orderId))
    .where(
      and(
        or(
          eq(order.status, 'confirmed'),
          eq(order.status, 'processing'),
          eq(order.status, 'shipped')
        ),
        sql`${deliveryTracking.id} IS NULL`
      )
    )
    .orderBy(desc(order.createdAt))
    .limit(50);

  return orders;
}
