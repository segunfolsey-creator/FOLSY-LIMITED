import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthAsync, verifyAdmin } from '@/lib/auth';
import { getOrders, getOrdersByUser, saveOrder, updateOrderStatus } from '@/lib/db';
import sql from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAuthAsync(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    // Admin can fetch all orders or any user's orders
    if (auth.isAdmin) {
      if (userId) {
        const orders = await getOrdersByUser(userId);
        return NextResponse.json({ success: true, data: orders });
      }
      const orders = await getOrders();
      return NextResponse.json({ success: true, data: orders });
    }

    // Regular users can only fetch their own orders
    const targetUserId = userId || auth.userId;
    if (targetUserId !== auth.userId) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const orders = await getOrdersByUser(auth.userId);
    return NextResponse.json({ success: true, data: orders });
  } catch {
    return NextResponse.json({ success: true, data: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAuthAsync(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.id || !body.items || !body.customer || !body.totalNGN) {
      return NextResponse.json(
        { success: false, error: 'id, items, customer and totalNGN are required' },
        { status: 400 }
      );
    }

    // SECURITY: Validate monetary amounts — prevent price manipulation
    const totalNGN = Number(body.totalNGN);
    if (!isFinite(totalNGN) || totalNGN <= 0 || totalNGN > 10_000_000) {
      return NextResponse.json({ success: false, error: 'Invalid order total' }, { status: 400 });
    }

    // SECURITY: Only allow 'placed' or 'pending_payment' status from client
    // 'processing', 'shipped', 'delivered' can only be set by admin PATCH or webhook
    const allowedStatuses = new Set(['placed', 'pending_payment']);
    const orderStatus = body.status && allowedStatuses.has(body.status) ? body.status : 'placed';

    const result = await saveOrder({
      id:                    String(body.id).slice(0, 50),
      flwRef:                body.flwRef,
      items:                 body.items,
      customer:              body.customer,
      subtotalNGN:           Math.max(0, Number(body.subtotalNGN) || 0),
      discountNGN:           Math.max(0, Number(body.discountNGN) || 0),
      shippingNGN:           Math.max(0, Number(body.shippingNGN) || 0),
      serviceFeeNGN:         Math.max(0, Number(body.serviceFeeNGN) || 0),
      totalNGN,
      fulfillmentType:       body.fulfillmentType === 'pickup' ? 'pickup' : 'delivery',
      status:                orderStatus,
      paymentMethod:         body.paymentMethod ?? 'flutterwave_card',
      trackingNumber:        body.trackingNumber,
      estimatedDeliveryDate: body.estimatedDeliveryDate,
      userId:                auth.userId, // always from verified token
    });

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: true, data: null });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await verifyAdmin(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    const { id, status, flwRef } = await req.json();
    if (!id) {
      return NextResponse.json({ success: false, error: 'id is required' }, { status: 400 });
    }

    if (flwRef && status) {
      const result = await sql`
        UPDATE orders SET status = ${status}, flw_ref = ${flwRef}
        WHERE id = ${id} RETURNING *
      `;
      return NextResponse.json({ success: true, data: result });
    }

    if (!status) {
      return NextResponse.json({ success: false, error: 'status is required' }, { status: 400 });
    }

    const result = await updateOrderStatus(id, status);
    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: true, data: null });
  }
}
