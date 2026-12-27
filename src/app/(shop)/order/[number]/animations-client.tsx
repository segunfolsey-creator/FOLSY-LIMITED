'use client';
import dynamic from 'next/dynamic';

const SuccessAnimation = dynamic(() => import('./success-animation'), { ssr: false });
const PaymentFailedAnimation = dynamic(() => import('./payment-failed-animation'), { ssr: false });

export function OrderSuccessAnimation({ orderNumber }: { orderNumber: string }) {
  return <SuccessAnimation orderNumber={orderNumber} />;
}

export function OrderPaymentFailedAnimation() {
  return <PaymentFailedAnimation />;
}
