/**
 * Order fraud scoring for FOLSY.
 *
 * The scoring function is pure: the checkout action gathers the database
 * context (order history, account age, IP order volume) and passes it in, so
 * the rules below stay cheap, deterministic, and safe to reason about.
 *
 * Tuning principle: be conservative. Every signal is only counted when the
 * evidence is unambiguous, so legitimate Nigerian customers are never blocked
 * by a single weak signal.
 */

export type FraudInput = {
  email: string;
  /** Whole naira order total. */
  total: number;
  phone: string;
  shippingLine1: string;
  shippingState: string;
  ip: string | null;
  accountCreatedAt: Date | null;
  /** Completed or pending orders this email has placed before this one. */
  priorOrderCount: number;
  /** Delivery states used by this email's previous orders. */
  priorStates: string[];
  /** Orders placed from the same IP in the last 24 hours, excluding this one. */
  ipOrdersLast24h: number;
  placedAt?: Date;
};

export type FraudLevel = 'low' | 'medium' | 'high';

export type FraudResult = {
  score: number;
  level: FraudLevel;
  reasons: string[];
};

export const FRAUD_MEDIUM_THRESHOLD = 30;
export const FRAUD_HIGH_THRESHOLD = 60;

/** Free disposable inbox domains commonly used for throwaway order accounts. */
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.net',
  'guerrillamail.biz',
  'sharklasers.com',
  'grr.la',
  'tempmail.com',
  'temp-mail.org',
  'tempmailo.com',
  '10minutemail.com',
  'throwam.com',
  'yopmail.com',
  'yopmail.net',
  'trashmail.com',
  'dispostable.com',
  'getnada.com',
  'fakeinbox.com',
  'maildrop.cc',
  'mailnesia.com',
  'mohmal.com',
  'mytemp.email',
]);

export function isDisposableEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1] ?? '';
  if (!domain) return false;
  // Check the domain and every parent suffix so subdomain-based services match too.
  const parts = domain.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    if (DISPOSABLE_DOMAINS.has(parts.slice(i).join('.'))) return true;
  }
  return false;
}

/** Reads the client IP from platform headers in a server action or route handler. */
export function ipFromHeaderList(headers: { get(name: string): string | null }): string | null {
  return (
    headers.get('cf-connecting-ip')?.trim() ||
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    null
  );
}

/** All-same-digit numbers and long sequential runs read as fake phone numbers. */
function looksFakePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 14) return true;
  if (/^(\d)\1+$/.test(digits)) return true;
  // Longest ascending or descending run of digits (e.g. 1234567 or 8765432).
  let longest = 1;
  let run = 1;
  let step = 0;
  for (let i = 1; i < digits.length; i++) {
    const delta = digits.charCodeAt(i) - digits.charCodeAt(i - 1);
    if (Math.abs(delta) === 1 && delta === step) {
      run += 1;
    } else {
      run = Math.abs(delta) === 1 ? 2 : 1;
      step = Math.abs(delta) === 1 ? delta : 0;
    }
    longest = Math.max(longest, run);
  }
  return longest >= 7;
}

/** Nigeria runs on WAT (UTC+1) year-round, so the local hour is UTC + 1. */
function lagosHour(at: Date): number {
  return (at.getUTCHours() + 1) % 24;
}

export function scoreFraud(input: FraudInput): FraudResult {
  const reasons: string[] = [];
  let score = 0;

  const isFirstOrder = input.priorOrderCount === 0;
  if (isFirstOrder && input.total > 200_000) {
    score += 25;
    reasons.push('Large first order from this email');
  }

  if (
    input.priorStates.length > 0 &&
    input.shippingState &&
    !input.priorStates.map((s) => s.toLowerCase()).includes(input.shippingState.toLowerCase())
  ) {
    score += 10;
    reasons.push('Delivery state differs from this customer’s previous orders');
  }

  if (isDisposableEmail(input.email)) {
    score += 20;
    reasons.push('Disposable email domain');
  }

  if (input.ip && input.ipOrdersLast24h > 3) {
    score += 30;
    reasons.push(`Same IP placed ${input.ipOrdersLast24h} orders in the last 24 hours`);
  }

  const hour = lagosHour(input.placedAt ?? new Date());
  if (hour >= 2 && hour < 5) {
    score += 5;
    reasons.push('Order placed between 2am and 5am Nigeria time');
  }

  if (looksFakePhone(input.phone)) {
    score += 15;
    reasons.push('Phone number is invalid or looks fake');
  }

  if (input.shippingLine1.trim().length < 8) {
    score += 10;
    reasons.push('Shipping address is suspiciously short');
  }

  if (input.accountCreatedAt && Date.now() - input.accountCreatedAt.getTime() < 10 * 60_000) {
    score += 20;
    reasons.push('Account created less than 10 minutes before the order');
  }

  score = Math.max(0, Math.min(100, score));
  const level: FraudLevel =
    score >= FRAUD_HIGH_THRESHOLD ? 'high' : score >= FRAUD_MEDIUM_THRESHOLD ? 'medium' : 'low';
  return { score, level, reasons };
}
