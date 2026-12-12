import { deliveryFee, type DeliveryMethod } from './shipping';

/** Pure order-total calculation, used for display on the client and authoritatively on the server. */
export function orderTotals(input: {
  subtotal: number;
  discount: number;
  freeShippingCoupon: boolean;
  method: DeliveryMethod;
  state: string;
}) {
  const discount = Math.min(input.discount, input.subtotal);
  const afterDiscount = input.subtotal - discount;
  const shipping = deliveryFee(input.method, input.state, afterDiscount, input.freeShippingCoupon);
  return { subtotal: input.subtotal, discount, shipping, total: afterDiscount + shipping };
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending_payment: 'Awaiting payment',
  confirmed: 'Confirmed',
  processing: 'Being packed',
  shipped: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const PAYMENT_LABEL: Record<string, string> = {
  flutterwave: 'Card, transfer or USSD',
  pay_on_delivery: 'Pay on delivery',
};
