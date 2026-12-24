import { NextResponse } from 'next/server';
import { getDeliveryByTrackingNumber } from '@/lib/tracking';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { trackingNumber, email } = body;

    if (!trackingNumber || !email) {
      return NextResponse.json(
        { error: 'Tracking number and email are required' },
        { status: 400 },
      );
    }

    const tracking = await getDeliveryByTrackingNumber(trackingNumber);

    if (!tracking) {
      return NextResponse.json(
        { error: 'Tracking information not found' },
        { status: 404 },
      );
    }

    // Verify email matches order
    if (tracking.order.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { error: 'Email does not match order' },
        { status: 403 },
      );
    }

    return NextResponse.json(tracking);
  } catch (error) {
    console.error('Tracking search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
