import 'server-only';

const API = 'https://api.flutterwave.com/v3';

function key() {
  const k = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!k) throw new Error('FLUTTERWAVE_SECRET_KEY is not set');
  return k;
}

function subaccountId() {
  return process.env.FLUTTERWAVE_SUBACCOUNT_ID ?? null;
}

/** Creates a hosted-checkout payment link (Flutterwave Standard).
 *  All payments are routed to the configured subaccount so settlement
 *  goes directly to Segun's account. */
export async function createPaymentLink(input: {
  txRef: string;
  amount: number;
  redirectUrl: string;
  customer: { email: string; name: string; phone: string };
  title: string;
}) {
  const sub = subaccountId();

  const res = await fetch(`${API}/payments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tx_ref: input.txRef,
      amount: input.amount,
      currency: 'NGN',
      redirect_url: input.redirectUrl,
      payment_options: 'card,banktransfer,ussd',
      customer: {
        email: input.customer.email,
        name: input.customer.name,
        phonenumber: input.customer.phone,
      },
      customizations: {
        title: input.title,
        description: `Payment for order ${input.txRef}`,
      },
      // Route settlement to the subaccount; 100% of the transaction value
      // is settled there (Flutterwave keeps its own processing fee separately).
      ...(sub
        ? {
            subaccounts: [{ id: sub }],
          }
        : {}),
    }),
    cache: 'no-store',
  });

  const json = (await res.json().catch(() => null)) as {
    status?: string;
    data?: { link?: string };
    message?: string;
  } | null;

  if (!res.ok || json?.status !== 'success' || !json.data?.link) {
    const errMsg = `Flutterwave: ${json?.message ?? res.statusText} (status: ${res.status})`;
    console.error('[flutterwave] createPaymentLink failed:', errMsg, JSON.stringify(json));
    throw new Error(errMsg);
  }
  return json.data.link;
}

/** Requests a full refund for a previously verified transaction (best effort). */
export async function refundTransaction(transactionId: string): Promise<boolean> {
  const res = await fetch(`${API}/transactions/${transactionId}/refunds`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => null)) as { status?: string; message?: string } | null;
  if (!res.ok || json?.status !== 'success') {
    console.error('[flutterwave] refund failed:', json?.message ?? res.statusText, `(status: ${res.status})`);
    return false;
  }
  return true;
}

export type VerifiedTransaction = {
  id: number;
  status: string;
  txRef: string;
  amount: number;
  currency: string;
};

/** Verifies a transaction server-to-server. Never trust redirect query params alone. */
export async function verifyTransaction(transactionId: string): Promise<VerifiedTransaction | null> {
  if (!/^\d+$/.test(transactionId)) return null;
  const res = await fetch(`${API}/transactions/${transactionId}/verify`, {
    headers: { Authorization: `Bearer ${key()}` },
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => null)) as
    | {
        status?: string;
        data?: {
          id: number;
          status: string;
          tx_ref: string;
          amount: number;
          currency: string;
        };
      }
    | null;
  if (!res.ok || json?.status !== 'success' || !json.data) return null;
  const d = json.data;
  return { id: d.id, status: d.status, txRef: d.tx_ref, amount: d.amount, currency: d.currency };
}
