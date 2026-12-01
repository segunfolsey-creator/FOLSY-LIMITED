import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/notify
 * Sends a WhatsApp message to admin via Meta WhatsApp Business API.
 *
 * Payload: { type: 'order' | 'review', data: { ... } }
 *
 * Requires in .env:
 *   WHATSAPP_ACCESS_TOKEN    — Meta permanent system user token
 *   WHATSAPP_PHONE_NUMBER_ID — Phone number ID from Meta Business dashboard
 *   ADMIN_WHATSAPP_NUMBER    — Admin WhatsApp number in E.164 format (e.g. 2348105553121)
 */

const WA_API_URL = `https://graph.facebook.com/v19.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

// Builds the WhatsApp message text based on notification type
function buildMessage(type: string, data: Record<string, any>): string {
  if (type === 'order') {
    const items = (data.items as any[])
      .map((i: any) => `  • ${i.product.name} × ${i.quantity} = ₦${(i.product.priceNGN * i.quantity).toLocaleString('en-NG')}`)
      .join('\n');

    return [
      `🛍️ *NEW ORDER — FOLSEY LIMITED — ${data.id}*`,
      ``,
      `👤 *Customer:* ${data.customer.fullName}`,
      `📞 *Phone:* ${data.customer.phone}`,
      `📧 *Email:* ${data.customer.email}`,
      ``,
      `📦 *Items:*`,
      items,
      ``,
      `🚚 *Fulfillment:* ${data.fulfillmentType === 'delivery' ? 'Delivery' : 'Pickup'}`,
      data.fulfillmentType === 'delivery' && data.customer.address
        ? `📍 *Address:* ${[data.customer.address, data.customer.city, data.customer.state].filter(Boolean).join(', ')}`
        : null,
      ``,
      `💰 *Subtotal:* ₦${Number(data.subtotalNGN).toLocaleString('en-NG')}`,
      data.discountNGN > 0 ? `🎟️ *Discount:* -₦${Number(data.discountNGN).toLocaleString('en-NG')}` : null,
      `🚀 *Delivery fee:* ${data.shippingNGN === 0 ? 'Free' : `₦${Number(data.shippingNGN).toLocaleString('en-NG')}`}`,
      `✅ *TOTAL PAID:* ₦${Number(data.totalNGN).toLocaleString('en-NG')}`,
      ``,
      `🔖 *Payment ref:* ${data.flwRef || 'Pending'}`,
      `📋 *Tracking:* ${data.trackingNumber || 'N/A'}`,
      ``,
      `Reply to this customer on WhatsApp: wa.me/${data.customer.phone?.replace(/\D/g, '')}`,
    ].filter(line => line !== null).join('\n');
  }

  if (type === 'review') {
    const stars = '⭐'.repeat(data.rating);
    return [
      `💬 *NEW REVIEW — FOLSEY LIMITED — ${data.productName}*`,
      ``,
      `👤 *From:* ${data.userName}`,
      `${stars} *(${data.rating}/5)*`,
      data.title ? `📌 *"${data.title}"*` : null,
      ``,
      `"${data.comment}"`,
      ``,
      `🔗 View in Admin Panel`,
    ].filter(line => line !== null).join('\n');
  }

  return `📢 Folsey Limited notification: ${type}`;
}

export async function POST(req: NextRequest) {
  // SECURITY: Internal-only endpoint — verify shared secret header
  const internalSecret = req.headers.get('x-internal-secret');
  const expectedSecret = process.env.INTERNAL_API_SECRET;
  if (!expectedSecret || !internalSecret || internalSecret !== expectedSecret) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { type, data } = await req.json();

    if (!type || !data) {
      return NextResponse.json({ success: false, error: 'type and data are required' }, { status: 400 });
    }

    const accessToken   = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const adminPhone    = process.env.ADMIN_WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2348105553121';

    if (!accessToken || !phoneNumberId) {
      // WhatsApp not configured — log and return success so it doesn't break the flow
      console.warn('[notify] WhatsApp not configured. Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in env.');
      return NextResponse.json({ success: true, sent: false, reason: 'not_configured' });
    }

    const message = buildMessage(type, data);

    const res = await fetch(WA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to:                adminPhone,
        type:              'text',
        text:              { body: message },
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      console.error('[notify] WhatsApp API error:', result);
      return NextResponse.json({ success: false, error: result?.error?.message || 'WhatsApp send failed' }, { status: 500 });
    }

    return NextResponse.json({ success: true, sent: true, messageId: result?.messages?.[0]?.id });
  } catch (err: any) {
    console.error('[notify] Unexpected error:', err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
