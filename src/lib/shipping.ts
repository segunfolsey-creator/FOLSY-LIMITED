/* Delivery options and pricing rules. Shared by the client (display) and server (authoritative totals). */

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
] as const;

/**
 * FOLSY Delivery System:
 * - Drop-off Point: ₦350/km (customer picks up from agreed location)
 * - Doorstep Delivery: ₦350/km (full door-to-door service)
 * - Customer Pickup: FREE (customer collects from store)
 * 
 * Pricing:
 * - Rate: ₦350 per kilometer (one-way)
 * - Minimum: 1km = ₦700 (accounts for partial kilometers, rounds up)
 * - Maximum: No limit within Nigeria
 */

export type DeliveryMethod = 'dropoff' | 'doorstep' | 'pickup';

export const DELIVERY_OPTIONS: {
  id: DeliveryMethod;
  label: string;
  description: string;
  requiresDistance: boolean;
}[] = [
  {
    id: 'doorstep',
    label: 'Doorstep delivery',
    description: 'Full door-to-door service - ₦350 per kilometer',
    requiresDistance: true,
  },
  {
    id: 'dropoff',
    label: 'Drop-off point',
    description: 'Pick up from agreed location near you - ₦350 per kilometer',
    requiresDistance: true,
  },
  {
    id: 'pickup',
    label: 'Customer pickup (Free)',
    description: 'Collect from our store - Ready same day',
    requiresDistance: false,
  },
];

/**
 * Calculate delivery fee based on distance in kilometers
 * @param method - Delivery method
 * @param distanceKm - Distance in kilometers (optional, defaults to 0)
 * @returns Delivery fee in kobo (naira * 100)
 */
export function deliveryFee(method: DeliveryMethod, distanceKm: number = 0): number {
  if (method === 'pickup') return 0;
  
  // Round up distance (1.2km → 2km, 5.5km → 6km)
  const effectiveDistance = Math.ceil(distanceKm);
  
  // ₦350 per kilometer
  const feeNaira = effectiveDistance * 350;
  
  // Minimum fee is ₦700 (at least 2km worth, even for 1km)
  const finalFee = Math.max(700, feeNaira);
  
  // Return in kobo
  return finalFee * 100;
}

/**
 * Calculate distance fee display text
 */
export function deliveryFeeDisplay(method: DeliveryMethod, distanceKm: number = 0): string {
  if (method === 'pickup') return 'Free';
  const effectiveDistance = Math.max(1, Math.ceil(distanceKm));
  const feeNaira = Math.max(700, effectiveDistance * 350);
  return `₦${feeNaira.toLocaleString()} (${effectiveDistance}km)`;
}

/** Estimated delivery window */
export function deliveryEstimate(method: DeliveryMethod, from = new Date()): string {
  if (method === 'pickup') return 'Ready same day';
  
  const addWorkingDays = (d: Date, n: number) => {
    const r = new Date(d);
    while (n > 0) {
      r.setDate(r.getDate() + 1);
      if (r.getDay() !== 0) n--; // Mon–Sat deliveries
    }
    return r;
  };
  
  // Both doorstep and dropoff: 1-2 working days
  const range: [number, number] = [1, 2];
  const fmt = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
  const a = addWorkingDays(from, range[0]);
  const b = addWorkingDays(from, range[1]);
  
  return `${fmt.format(a)} – ${fmt.format(b)}`;
}
