import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

/**
 * POST /api/email — INTERNAL ONLY
 * Sends a notification email to admin via Resend.
 * Protected by x-internal-secret header — not callable by customers.
 */

// SECURITY: Escape all HTML special characters to prevent XSS
// when customer-controlled data is embedded in HTML email templates
function esc(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Validate phone format before embedding in tel: href
function safePhone(phone: string | undefined): string {
  if (!phone) return '';
  const clean = phone.replace(/[^\d+\-\s()]/g, '').slice(0, 20);
  return clean;
}

// Validate email format before embedding in mailto: href
function safeEmail(email: string | undefined): string {
  if (!email) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '';
  return email.slice(0, 254);
}

function buildOrderHTML(data: Record<string, any>): string {
  const customer     = data.customer || {};
  const safeName     = esc(customer.fullName);
  const safePhoneStr = esc(safePhone(customer.phone));
  const safeEmailStr = esc(safeEmail(customer.email));
  const safeAddress  = esc([customer.address, customer.city, customer.state].filter(Boolean).join(', '));
  const safeOrderId  = esc(data.id);
  const safeFlwRef   = esc(data.flwRef || 'Pending');

  const address = data.fulfillmentType === 'delivery' && customer.address
    ? safeAddress
    : 'Store Pickup';

  const items = Array.isArray(data.items)
    ? data.items.map((i: any) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #fdecea;">${esc(i.product?.name)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #fdecea;text-align:center;">${Number(i.quantity) || 0}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #fdecea;text-align:right;font-weight:bold;">₦${(Number(i.product?.priceNGN || 0) * Number(i.quantity || 0)).toLocaleString('en-NG')}</td>
        </tr>`).join('')
    : '';

  const totalNGN    = Number(data.totalNGN)    || 0;
  const discountNGN = Number(data.discountNGN) || 0;
  const shippingNGN = Number(data.shippingNGN) || 0;
  const appUrl      = process.env.NEXT_PUBLIC_APP_URL || 'https://folsey.vercel.app';

  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"/></head>
    <body style="margin:0;padding:0;font-family:'Lato',system-ui,sans-serif;background:#fdf6f5;">
      <div style="max-width:600px;margin:24px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(192,57,43,0.1);">
        <div style="background:linear-gradient(135deg,#96241a,#C0392B);padding:32px 24px;text-align:center;">
          <h1 style="margin:0;color:#F5A623;font-size:24px;letter-spacing:2px;">FOLSEY LIMITED</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:13px;">Fashion for Every Occasion</p>
        </div>
        <div style="background:#F5A623;padding:12px 24px;text-align:center;">
          <p style="margin:0;color:#1a1a2e;font-weight:bold;font-size:15px;">🛍️ New Order Received!</p>
        </div>
        <div style="padding:24px 24px 0;">
          <div style="background:#fdecea;border-radius:12px;padding:16px;">
            <p style="margin:0;font-size:12px;color:#C0392B;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Order ID</p>
            <p style="margin:4px 0 0;font-size:20px;font-weight:bold;color:#1a1a2e;">${safeOrderId}</p>
          </div>
        </div>
        <div style="padding:24px;">
          <h2 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:1px;color:#C0392B;">Customer</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#888;width:100px;">Name</td><td style="font-weight:bold;">${safeName}</td></tr>
            <tr><td style="padding:6px 0;color:#888;">Phone</td><td><a href="tel:${safePhoneStr}" style="color:#C0392B;">${safePhoneStr}</a></td></tr>
            <tr><td style="padding:6px 0;color:#888;">Email</td><td><a href="mailto:${safeEmailStr}" style="color:#C0392B;">${safeEmailStr}</a></td></tr>
            <tr><td style="padding:6px 0;color:#888;">Delivery</td><td>${address}</td></tr>
          </table>
        </div>
        <div style="padding:0 24px 24px;">
          <h2 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:1px;color:#C0392B;">Items Ordered</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <thead><tr style="background:#fdecea;">
              <th style="padding:8px 12px;text-align:left;color:#C0392B;">Product</th>
              <th style="padding:8px 12px;text-align:center;color:#C0392B;">Qty</th>
              <th style="padding:8px 12px;text-align:right;color:#C0392B;">Price</th>
            </tr></thead>
            <tbody>${items}</tbody>
          </table>
        </div>
        <div style="padding:0 24px 24px;">
          <div style="border-top:2px solid #fdecea;padding-top:16px;">
            ${discountNGN > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;"><span style="color:#888;">Discount</span><span style="color:#22c55e;font-weight:bold;">-₦${discountNGN.toLocaleString('en-NG')}</span></div>` : ''}
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;"><span style="color:#888;">Delivery</span><span>${shippingNGN === 0 ? 'Free' : `₦${shippingNGN.toLocaleString('en-NG')}`}</span></div>
            <div style="display:flex;justify-content:space-between;background:#C0392B;color:#fff;padding:12px 16px;border-radius:10px;margin-top:8px;">
              <span style="font-weight:bold;font-size:16px;">TOTAL PAID</span>
              <span style="font-weight:bold;font-size:20px;color:#F5A623;">₦${totalNGN.toLocaleString('en-NG')}</span>
            </div>
          </div>
        </div>
        <div style="padding:0 24px 32px;text-align:center;">
          <a href="${esc(appUrl)}" style="display:inline-block;background:#C0392B;color:#fff;padding:12px 24px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:14px;margin:4px;">
            📊 Open Admin Panel
          </a>
        </div>
        <div style="background:#fdecea;padding:16px 24px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#888;">Folsey Limited · Lagos, Nigeria · Payment ref: ${safeFlwRef}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function buildReviewHTML(data: Record<string, any>): string {
  const rating      = Math.min(5, Math.max(1, Number(data.rating) || 1));
  const stars       = '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  const productName = esc(data.productName);
  const userName    = esc(data.userName);
  const title       = data.title ? esc(String(data.title).slice(0, 200)) : null;
  const comment     = esc(String(data.comment || '').slice(0, 2000));

  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family:system-ui,sans-serif;background:#fdf6f5;padding:24px;">
      <div style="max-width:500px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(192,57,43,0.1);">
        <div style="background:linear-gradient(135deg,#96241a,#C0392B);padding:24px;text-align:center;">
          <h1 style="margin:0;color:#F5A623;font-size:20px;">FOLSEY LIMITED</h1>
        </div>
        <div style="background:#F5A623;padding:10px;text-align:center;">
          <p style="margin:0;color:#1a1a2e;font-weight:bold;">💬 New Review Received!</p>
        </div>
        <div style="padding:24px;">
          <h2 style="color:#C0392B;margin:0 0 4px;font-size:16px;">${productName}</h2>
          <p style="margin:0 0 12px;color:#888;font-size:13px;">Reviewed by ${userName}</p>
          <p style="font-size:22px;margin:0 0 12px;">${stars}</p>
          ${title ? `<p style="font-weight:bold;margin:0 0 8px;font-size:15px;">"${title}"</p>` : ''}
          <p style="color:#444;font-size:14px;line-height:1.6;background:#fdf6f5;padding:16px;border-radius:10px;border-left:3px solid #C0392B;margin:0;">${comment}</p>
        </div>
        <div style="background:#fdecea;padding:16px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#888;">Folsey Limited · Lagos, Nigeria</p>
        </div>
      </div>
    </body>
    </html>
  `;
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

    const apiKey     = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@folseylimited.com';

    if (!apiKey) {
      console.warn('[email] Resend not configured. Set RESEND_API_KEY in env.');
      return NextResponse.json({ success: true, sent: false, reason: 'not_configured' });
    }

    const resend = new Resend(apiKey);
    let subject = '';
    let html    = '';

    if (type === 'order') {
      const totalNGN = Number(data.totalNGN) || 0;
      const custName = String(data.customer?.fullName || 'Customer').slice(0, 100);
      subject = `🛍️ New Order ${String(data.id || '').slice(0, 50)} — ₦${totalNGN.toLocaleString('en-NG')} from ${custName}`;
      html    = buildOrderHTML(data);
    } else if (type === 'review') {
      const rating  = Number(data.rating) || 0;
      const product = String(data.productName || 'Product').slice(0, 100);
      subject = `💬 New ${rating}★ Review — ${product}`;
      html    = buildReviewHTML(data);
    } else {
      return NextResponse.json({ success: false, error: 'Unknown notification type' }, { status: 400 });
    }

    const { data: result, error } = await resend.emails.send({
      from:    'Folsey Limited <onboarding@resend.dev>',
      to:      [adminEmail],
      subject,
      html,
    });

    if (error) {
      console.error('[email] Resend error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, sent: true, emailId: result?.id });
  } catch (err: any) {
    console.error('[email] Unexpected error:', err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
