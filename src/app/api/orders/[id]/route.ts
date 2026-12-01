import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthAsync, verifyAdmin } from '@/lib/auth';
import { updateOrderStatus } from '@/lib/db';
import sql from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuthAsync(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Order id is required' }, { status: 400 });
    }

    const rows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
    if (rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    const order = rows[0];

    // Regular users can only view their own orders
    if (!auth.isAdmin && order.user_id !== auth.userId) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: order });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAdmin(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Order id is required' }, { status: 400 });
    }

    const body = await req.json();
    const { status } = body;
    if (!status) {
      return NextResponse.json({ success: false, error: 'status is required' }, { status: 400 });
    }

    const result = await updateOrderStatus(id, status);
    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: true, data: null });
  }
}
