import 'server-only';
import { Resend } from 'resend';
import { features, siteConfig } from './config';
import { formatNaira } from './format';

type Mail = { to: string; subject: string; html: string; text: string };

let resend: Resend | null = null;

/** Sends through Resend when configured; otherwise prints the email to the server console. */
export async function sendEmail(mail: Mail) {
  if (!features.email) {
    console.info(`\n[email:dev] To: ${mail.to}\n[email:dev] Subject: ${mail.subject}\n${mail.text}\n`);
    return;
  }
  resend ??= new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? `${siteConfig.name} <onboarding@resend.dev>`,
    to: mail.to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
  if (error) console.error('[email] Resend error', error);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function shell(subject: string, content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(subject)}</title>
  <style>
    body { margin:0; padding:0; background:#f4f4f4; font-family: Arial, Helvetica, sans-serif; }
    .wrapper { max-width:600px; margin:0 auto; background:#fff; }
    .header { background:#0E1330; padding:28px 32px; text-align:center; }
    .header h1 { color:#FFC21A; font-size:28px; margin:0; letter-spacing:2px; }
    .body { padding:32px; color:#222; }
    .footer { background:#0E1330; padding:20px 32px; text-align:center; color:#9ca3af; font-size:12px; }
    .footer a { color:#FFC21A; text-decoration:none; }
    .btn { display:inline-block; background:#FFC21A; color:#0E1330; font-weight:700; padding:14px 32px; border-radius:6px; text-decoration:none; font-size:16px; margin-top:24px; }
    table { width:100%; border-collapse:collapse; margin:16px 0; }
    th { background:#0E1330; color:#FFC21A; padding:10px 12px; text-align:left; font-size:13px; }
    td { padding:10px 12px; border-bottom:1px solid #eee; font-size:14px; }
    .total-row td { font-weight:700; border-top:2px solid #0E1330; border-bottom:none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>FOLSY</h1></div>
    <div class="body">${content}</div>
    <div class="footer">
      <p>Need help? <a href="mailto:support@folsylimited.com">support@folsylimited.com</a></p>
      <p>
        <a href="https://instagram.com/folsylimited">Instagram @folsylimited</a> &nbsp;|&nbsp;
        <a href="https://tiktok.com/@segunoluwole37">TikTok @segunoluwole37</a>
      </p>
      <p style="margin-top:12px">&copy; 2025 FOLSY LIMITED. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

const btn = (href: string, label: string) =>
  `<a href="${esc(href)}" class="btn">${esc(label)}</a>`;

export function passwordResetEmail(to: string, url: string): Mail {
  const subject = 'Reset your FOLSY password';
  const content = `
    <p style="color:#dc2626;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:12px 16px;font-size:14px;">
      🔒 Security notice: this link expires in <strong>1 hour</strong>.
    </p>
    <p style="font-size:16px;margin-top:20px;">Someone requested a password reset for your FOLSY account. Click the button below to choose a new password.</p>
    <p>${btn(url, 'Reset Password')}</p>
    <p style="color:#6b7280;font-size:13px;margin-top:24px;">If you didn't request this, your account is safe — no action needed.</p>
  `;
  return {
    to,
    subject,
    text: `Reset your FOLSY password\n\nUse this link to choose a new password. It expires in 1 hour.\n\n${url}\n\nIf you didn't request this, your account is safe — no action needed.`,
    html: shell(subject, content),
  };
}

export function orderConfirmationEmail(o: {
  to: string;
  number: string;
  url: string;
  total: number;
  paymentMethod: string;
  items: { name: string; size: string; color: string; quantity: number; unitPrice: number }[];
  customerName?: string;
  state?: string;
}): Mail {
  const subject = `Order ${o.number} confirmed — FOLSY`;
  const firstName = o.customerName ? esc(o.customerName.split(' ')[0]) : 'there';

  const delivery = o.state?.toLowerCase() === 'lagos'
    ? 'Estimated delivery: <strong>tomorrow</strong>'
    : 'Estimated delivery: <strong>2–5 business days</strong>';

  const rows = o.items
    .map(
      (i) =>
        `<tr>
          <td>${esc(i.name)}</td>
          <td>${esc(i.size)}</td>
          <td>${i.quantity}</td>
          <td style="text-align:right">${formatNaira(i.unitPrice * i.quantity)}</td>
        </tr>`,
    )
    .join('');

  const content = `
    <p style="font-size:18px;font-weight:700;margin-top:0;">Hi ${firstName}, your order has been confirmed! 🎉</p>
    <p>Order <strong>#${esc(o.number)}</strong> &nbsp;·&nbsp; ${new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    <table>
      <thead>
        <tr>
          <th>Product</th>
          <th>Size</th>
          <th>Qty</th>
          <th style="text-align:right">Price</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
      <tfoot>
        <tr class="total-row">
          <td colspan="3">Total</td>
          <td style="text-align:right">${formatNaira(o.total)}</td>
        </tr>
      </tfoot>
    </table>
    <p style="font-size:14px;color:#374151;margin-top:4px;">${delivery}</p>
    <p>${btn(o.url, 'Track your order')}</p>
  `;

  return {
    to: o.to,
    subject,
    text: `Hi ${firstName}, your order #${o.number} is confirmed!\n\nTotal: ${formatNaira(o.total)}\n\nTrack it here: ${o.url}`,
    html: shell(subject, content),
  };
}

export function orderStatusEmail(to: string, number: string, statusLabel: string, url: string): Mail {
  const status = statusLabel.toLowerCase();

  let heroBg = '#0E1330';
  let icon = '📋';
  let heading = `Your order is ${esc(statusLabel.toLowerCase())}`;

  if (status === 'packed' || status === 'being packed') {
    heroBg = '#ea580c';
    icon = '📦';
    heading = 'Your order is being packed';
  } else if (status === 'shipped' || status === 'on its way') {
    heroBg = '#2563eb';
    icon = '🚚';
    heading = 'Your order is on its way!';
  } else if (status === 'delivered') {
    heroBg = '#16a34a';
    icon = '✅';
    heading = 'Your order has been delivered!';
  }

  const rateBtn =
    status === 'delivered'
      ? `<p style="margin-top:16px;">${btn(`https://folsylimited.com/order/${encodeURIComponent(number)}?rate=1`, 'Rate your order')}</p>`
      : '';

  const subject = `Order ${number}: ${statusLabel}`;
  const content = `
    <div style="background:${heroBg};border-radius:8px;padding:24px 28px;text-align:center;margin-bottom:24px;">
      <div style="font-size:48px;line-height:1;">${icon}</div>
      <p style="color:#fff;font-size:20px;font-weight:700;margin:12px 0 0;">${heading}</p>
    </div>
    <p style="font-size:15px;">Order <strong>#${esc(number)}</strong> is now <strong>${esc(statusLabel)}</strong>.</p>
    <p>${btn(url, 'View order')}</p>
    ${rateBtn}
  `;

  return {
    to,
    subject,
    text: `Your order ${number} is now: ${statusLabel}.\n${url}`,
    html: shell(subject, content),
  };
}

export function backInStockEmail(
  to: string,
  productName: string,
  size: string,
  url: string,
  imageUrl?: string,
): Mail {
  const subject = `${productName} is back in stock`;
  const imgTag = imageUrl
    ? `<img src="${esc(imageUrl)}" alt="${esc(productName)}" style="max-width:100%;border-radius:8px;margin:12px 0" />`
    : '';
  const content = `
    <div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:6px;padding:10px 16px;font-weight:700;font-size:15px;margin-bottom:16px;">
      ⚡ Limited stock — act fast!
    </div>
    <p style="font-size:20px;font-weight:700;margin:0 0 8px;">${esc(productName)}</p>
    <p style="color:#374151;font-size:14px;margin:0 0 12px;">Size <strong>${esc(size)}</strong> is available again.</p>
    ${imgTag}
    <p>${btn(url, 'Shop now')}</p>
  `;
  return {
    to,
    subject,
    text: `Good news — ${productName} (${size}) is back. Stock is limited.\n${url}`,
    html: shell(subject, content),
  };
}

export function welcomeEmail(to: string, name: string): Mail {
  const subject = 'Welcome to FOLSY!';
  const firstName = esc(name.split(' ')[0]);
  const content = `
    <p style="font-size:22px;font-weight:700;margin-top:0;">Welcome to FOLSY, ${firstName}! 🎉</p>
    <p style="font-size:15px;color:#374151;">Your account is now active. Start exploring our latest collections.</p>
    <p>${btn('https://folsylimited.com', 'Shop Now')}</p>
  `;
  return {
    to,
    subject,
    text: `Welcome to FOLSY, ${name}!\n\nYour account is now active. Start exploring our latest collections.\n\nhttps://folsylimited.com`,
    html: shell(subject, content),
  };
}
