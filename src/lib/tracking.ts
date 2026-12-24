import 'server-only';
import { db } from '@/db';
import { deliveryTracking, deliveryLocationHistory, order } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { DeliveryLocation } from '@/db/schema';

/**
 * Generate a unique tracking number
 * Format: TRK-YYYYMMDD-XXXX
 */
export function generateTrackingNumber(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `TRK-${dateStr}-${random}`;
}

/**
 * Create delivery tracking for an order
 */
export async function createDeliveryTracking(orderId: string) {
  const trackingNumber = generateTrackingNumber();
  
  const [tracking] = await db
    .insert(deliveryTracking)
    .values({
      orderId,
      trackingNumber,
      status: 'pending',
    })
    .returning();

  return tracking;
}

/**
 * Update delivery location and add to history
 */
export async function updateDeliveryLocation(
  trackingId: string,
  location: DeliveryLocation,
) {
  // Update current location
  await db
    .update(deliveryTracking)
    .set({
      currentLocation: location,
      updatedAt: new Date(),
    })
    .where(eq(deliveryTracking.id, trackingId));

  // Add to history
  await db.insert(deliveryLocationHistory).values({
    trackingId,
    location,
  });
}

/**
 * Update delivery status
 */
export async function updateDeliveryStatus(
  trackingId: string,
  status: string,
  actualDeliveryTime?: Date,
) {
  await db
    .update(deliveryTracking)
    .set({
      status,
      actualDeliveryTime,
      updatedAt: new Date(),
    })
    .where(eq(deliveryTracking.id, trackingId));
}

/**
 * Assign courier to delivery
 */
export async function assignCourier(
  trackingId: string,
  courierName: string,
  courierPhone: string,
  courierVehicle?: string,
) {
  await db
    .update(deliveryTracking)
    .set({
      courierName,
      courierPhone,
      courierVehicle,
      updatedAt: new Date(),
    })
    .where(eq(deliveryTracking.id, trackingId));
}

/**
 * Get delivery tracking by order ID
 */
export async function getDeliveryByOrderId(orderId: string) {
  return await db.query.deliveryTracking.findFirst({
    where: eq(deliveryTracking.orderId, orderId),
    with: {
      locationHistory: {
        orderBy: (history, { desc }) => [desc(history.createdAt)],
      },
      order: true,
    },
  });
}

/**
 * Get delivery tracking by tracking number
 */
export async function getDeliveryByTrackingNumber(trackingNumber: string) {
  return await db.query.deliveryTracking.findFirst({
    where: eq(deliveryTracking.trackingNumber, trackingNumber),
    with: {
      locationHistory: {
        orderBy: (history, { desc }) => [desc(history.createdAt)],
      },
      order: {
        with: {
          items: true,
        },
      },
    },
  });
}

/**
 * Calculate estimated delivery time based on distance
 * Simple calculation: 30 minutes base + 5 minutes per km
 */
export function calculateETA(
  currentLat: number,
  currentLng: number,
  destLat: number,
  destLng: number,
): Date {
  // Haversine formula to calculate distance
  const R = 6371; // Earth's radius in km
  const dLat = ((destLat - currentLat) * Math.PI) / 180;
  const dLng = ((destLng - currentLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((currentLat * Math.PI) / 180) *
      Math.cos((destLat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  // Calculate time: 30 min base + 5 min per km
  const travelMinutes = 30 + distance * 5;
  
  const eta = new Date();
  eta.setMinutes(eta.getMinutes() + travelMinutes);
  
  return eta;
}

/**
 * Geocode address to coordinates (using Nominatim - OpenStreetMap)
 * Free service, no API key required
 */
export async function geocodeAddress(address: string): Promise<DeliveryLocation | null> {
  try {
    // Use Nominatim (OpenStreetMap's geocoding service)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
      {
        headers: {
          'User-Agent': 'FOLSY-Delivery-Tracking/1.0',
        },
      }
    );
    
    const data = await response.json();
    
    if (data && data.length > 0) {
      const result = data[0];
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        address: result.display_name,
        timestamp: new Date().toISOString(),
      };
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}
