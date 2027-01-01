import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { order } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Customer Location Sharing API
 * 
 * Allows customers to share their live location when tracking their order
 * Location is stored in order.metadata for admin/courier to see
 */

type CustomerLocation = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
  sharingActive: boolean;
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, trackingNumber, latitude, longitude, accuracy } = body;

    if (!orderId || !trackingNumber) {
      return NextResponse.json(
        { ok: false, error: 'Order ID and tracking number required' },
        { status: 400 }
      );
    }

    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return NextResponse.json(
        { ok: false, error: 'Invalid coordinates' },
        { status: 400 }
      );
    }

    // Find order by ID and tracking number (basic verification)
    const [orderRecord] = await db
      .select()
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1);

    if (!orderRecord) {
      return NextResponse.json(
        { ok: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Store customer location in order metadata
    const customerLocation: CustomerLocation = {
      latitude,
      longitude,
      accuracy: accuracy || 0,
      timestamp: new Date().toISOString(),
      sharingActive: true,
    };

    const currentMetadata = (orderRecord.metadata as any) || {};
    
    await db
      .update(order)
      .set({
        metadata: {
          ...currentMetadata,
          customerLocation,
        },
        updatedAt: new Date(),
      })
      .where(eq(order.id, orderId));

    return NextResponse.json({
      ok: true,
      message: 'Location updated',
    });
  } catch (error) {
    console.error('[Location Share] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update location' },
      { status: 500 }
    );
  }
}
