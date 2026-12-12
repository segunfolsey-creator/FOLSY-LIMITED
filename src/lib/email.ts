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

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#F1F2EF;font-family:Arial,Helvetica,sans-serif;color:#0E1330">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;overflow:hidden">
<tr><td style="background:#0E1330;padding:20px 28px;color:#FFC21A;font-weight:800;font-size:20px;letter-spacing:2px">FOLSEY</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:22px">${esc(title)}</h1>${body}</td></tr>
<tr><td style="padding:16px 28px;background:#F7F7F5;font-size:12px;color:#5A5F73">${esc(siteConfig.legalName)} · Lagos, Nigeria · ${esc(siteConfig.supportEmail)}</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#1C3F94;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:bold">${esc(label)}</a>`;

export function passwordResetEmail(to: string, url: string): Mail {
  return {
    to,
    subject: 'Reset your FOLSEY password',
    text: `Use this link to choose a new password. It expires in 1 hour.\n\n${url}\n\nIf you didn’t ask for this, you can ignore this email.`,
    html: layout(
      'Reset your password',
      `<p>Use the button below to choose a new password. The link expires in 1 hour.</p><p>${button(url, 'Choose a new password')}</p><p style="color:#5A5F73;font-size:13px">If you didn’t ask for this, you can ignore this email.</p>`,
    ),
  };
}

export function orderConfirmationEmail(o: {
  to: string;
  number: string;
  url: string;
  total: number;
  paymentMethod: string;
  items: { name: string; size: string; color: string; quantity: number; unitPrice: number }[];
}): Mail {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)}<br><span style="color:#5A5F73;font-size:13px">${esc(i.color)} · ${esc(i.size)} · Qty ${i.quantity}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #eee">${formatNaira(i.unitPrice * i.quantity)}</td></tr>`,
    )
    .join('');
  const pay =
    o.paymentMethod === 'pay_on_delivery'
      ? 'You’ll pay the rider by transfer, card or cash when your order arrives.'
      : 'Your payment has been received.';
  return {
    to: o.to,
    subject: `Order ${o.number} confirmed`,
    text: `Thanks for shopping with FOLSEY. Order ${o.number} is confirmed. Total ${formatNaira(o.total)}. ${pay}\nTrack it here: ${o.url}`,
    html: layout(
      `Order ${o.number} is confirmed`,
      `<p>Thanks for shopping with us. ${pay}</p><table width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0">${rows}<tr><td style="padding-top:12px;font-weight:bold">Total</td><td align="right" style="padding-top:12px;font-weight:bold">${formatNaira(o.total)}</td></tr></table><p>${button(o.url, 'Track your order')}</p>`,
    ),
  };
}

export function orderStatusEmail(to: string, number: string, statusLabel: string, url: string): Mail {
  return {
    to,
    subject: `Order ${number}: ${statusLabel}`,
    text: `Your order ${number} is now: ${statusLabel}.\n${url}`,
    html: layout(`Your order is ${statusLabel.toLowerCase()}`, `<p>Order <b>${esc(number)}</b> is now <b>${esc(statusLabel)}</b>.</p><p>${button(url, 'View order')}</p>`),
  };
}

export function backInStockEmail(to: string, productName: string, size: string, url: string): Mail {
  return {
    to,
    subject: `${productName} is back in stock`,
    text: `Good news — ${productName} (${size}) is back. Stock is limited.\n${url}`,
    html: layout(`${productName} is back`, `<p>Size <b>${esc(size)}</b> is available again. Stock is limited.</p><p>${button(url, 'Shop it now')}</p>`),
  };
}
