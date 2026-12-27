import { siteConfig } from './config';

/**
 * Security alert emails for Simon (ADMIN_EMAIL).
 *
 * Deliberately free of `server-only` and of the Resend SDK so the middleware
 * can import it too: it talks to the Resend REST API over fetch, which works
 * in both the edge middleware and Node.js server actions.
 */

/** Owner's inbox; override with ADMIN_EMAIL in the environment. */
export function adminAlertEmail(): string {
  return process.env.ADMIN_EMAIL ?? 'segunFOLSY@gmail.com';
}

function fraudAlertHtml(reason: string, lines: string[]): string {
  const esc = (s: string) =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

  const rows = lines
    .map((line) => {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const label = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        return `<tr><td style="padding:8px 12px;font-weight:600;color:#374151;white-space:nowrap;width:40%">${esc(label)}</td><td style="padding:8px 12px;color:#111827;">${esc(value)}</td></tr>`;
      }
      return `<tr><td colspan="2" style="padding:8px 12px;color:#111827;">${esc(line)}</td></tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>🚨 Fraud Alert — FOLSY</title>
  <style>
    body { margin:0; padding:0; background:#f4f4f4; font-family: Arial, Helvetica, sans-serif; }
    .wrapper { max-width:600px; margin:0 auto; background:#fff; }
    .header { background:#0E1330; padding:28px 32px; text-align:center; }
    .header h1 { color:#FFC21A; font-size:28px; margin:0; letter-spacing:2px; }
    .body { padding:32px; color:#222; }
    .footer { background:#0E1330; padding:20px 32px; text-align:center; color:#9ca3af; font-size:12px; }
    .footer a { color:#FFC21A; text-decoration:none; }
    table { width:100%; border-collapse:collapse; margin:16px 0; }
    td { border-bottom:1px solid #eee; font-size:14px; vertical-align:top; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header"><h1>FOLSY</h1></div>
    <div class="body">
      <div style="background:#dc2626;border-radius:8px;padding:20px 24px;text-align:center;margin-bottom:24px;">
        <p style="color:#fff;font-size:22px;font-weight:700;margin:0;">🚨 Fraud Alert</p>
        <p style="color:#fca5a5;font-size:14px;margin:8px 0 0;">${esc(reason)}</p>
      </div>
      <p style="font-size:14px;color:#374151;">The following suspicious activity was detected on your store:</p>
      <table>
        <tbody>${rows}</tbody>
      </table>
      <p style="font-size:13px;color:#6b7280;margin-top:16px;">Review this in your admin dashboard and take action if needed.</p>
    </div>
    <div class="footer">
      <p>Need help? <a href="mailto:support@folsylimited.com">support@folsylimited.com</a></p>
      <p style="margin-top:12px">&copy; 2025 FOLSY LIMITED. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

/** Sends an alert with the agreed subject shape: "🚨 FOLSY Security Alert: [reason]". */
export async function sendSecurityAlert(reason: string, lines: string[]): Promise<void> {
  const subject = `🚨 Fraud Alert — FOLSY`;
  const text = [`Reason: ${reason}`, ...lines].join('\n');
  const html = fraudAlertHtml(reason, lines);
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    console.info(`\n[security-alert:dev] To: ${adminAlertEmail()}\n[security-alert:dev] Subject: ${subject}\n${text}\n`);
    return;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? `${siteConfig.name} <onboarding@resend.dev>`,
        to: adminAlertEmail(),
        subject,
        text,
        html,
      }),
      cache: 'no-store',
    });
    if (!res.ok) console.error('[security-alert] Resend error', res.status, await res.text().catch(() => ''));
  } catch (error) {
    console.error('[security-alert] failed to send', error);
  }
}
