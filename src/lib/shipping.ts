/* Delivery options and pricing rules. Shared by the client (display) and server (authoritative totals). */

export const FREE_SHIPPING_THRESHOLD = 50000;

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
] as const;

export type DeliveryMethod = 'standard' | 'express' | 'pickup';

export const DELIVERY_OPTIONS: {
  id: DeliveryMethod;
  label: string;
  description: (state: string) => string;
}[] = [
  {
    id: 'standard',
    label: 'Standard delivery',
    description: (state) => (state === 'Lagos' ? '1–2 working days' : '3–5 working days'),
  },
  {
    id: 'express',
    label: 'Express delivery',
    description: (state) => (state === 'Lagos' ? 'Next day if ordered by 2 pm' : '1–2 working days'),
  },
  {
    id: 'pickup',
    label: 'Pick up in store',
    description: () => 'Admiralty Way, Lekki Phase 1, ready in 3 hours',
  },
];

export function deliveryFee(method: DeliveryMethod, state: string, subtotalAfterDiscount: number, freeShippingCoupon = false) {
  if (method === 'pickup') return 0;
  const lagos = state === 'Lagos';
  if (method === 'express') return lagos ? 5000 : 8500;
  if (freeShippingCoupon || subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD) return 0;
  return lagos ? 2500 : 4500;
}

/** Estimated delivery window, e.g. "Tue 16 – Thu 18 Dec". */
export function deliveryEstimate(method: DeliveryMethod, state: string, from = new Date()) {
  const addWorkingDays = (d: Date, n: number) => {
    const r = new Date(d);
    while (n > 0) {
      r.setDate(r.getDate() + 1);
      if (r.getDay() !== 0) n--; // Mon–Sat deliveries
    }
    return r;
  };
  const range: [number, number] =
    method === 'pickup' ? [0, 0] : method === 'express' ? (state === 'Lagos' ? [1, 1] : [1, 2]) : state === 'Lagos' ? [1, 2] : [3, 5];
  const fmt = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
  const a = addWorkingDays(from, range[0]);
  const b = addWorkingDays(from, range[1]);
  if (method === 'pickup') return 'today';
  return range[0] === range[1] ? fmt.format(a) : `${fmt.format(a)} – ${fmt.format(b)}`;
}
