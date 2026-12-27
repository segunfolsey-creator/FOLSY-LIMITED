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

/** Sends an alert with the agreed subject shape: "🚨 FOLSY Security Alert: [reason]". */
export async function sendSecurityAlert(reason: string, lines: string[]): Promise<void> {
  const subject = `🚨 FOLSY Security Alert: ${reason}`;
  const text = lines.join('\n');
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
      }),
      cache: 'no-store',
    });
    if (!res.ok) console.error('[security-alert] Resend error', res.status, await res.text().catch(() => ''));
  } catch (error) {
    console.error('[security-alert] failed to send', error);
  }
}
