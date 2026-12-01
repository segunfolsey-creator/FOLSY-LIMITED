'use client';

import React, { useEffect, useState } from 'react';
import { X, Shield, CreditCard, Smartphone, Building2 } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { PaymentFailedAnimation } from './PaymentFailedAnimation';

declare global {
  interface Window {
    FlutterwaveCheckout?: (config: Record<string, unknown>) => void;
  }
}

export const FlutterwaveModal: React.FC = () => {
  const {
    isFlutterwaveOpen, setIsFlutterwaveOpen,
    pendingCheckoutOrder, handleFlutterwaveSuccess,
    formatPrice, whatsappNumber, activeCurrency,
  } = useShop();

  const [showFailedAnim, setShowFailedAnim] = useState(false);

  useEffect(() => {
    if (!document.getElementById('flw-script')) {
      const script    = document.createElement('script');
      script.id       = 'flw-script';
      script.src      = 'https://checkout.flutterwave.com/v3.js';
      script.async    = true;
      document.body.appendChild(script);
    }
  }, []);

  const launchFlutterwave = () => {
    if (!pendingCheckoutOrder || !window.FlutterwaveCheckout) return;

    const flwKey = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY || '';
    if (!flwKey || flwKey.includes('xxxx') || flwKey === 'FLWPUBK_TEST-PLACEHOLDER') {
      alert('Payment is not configured yet. Please contact the store via WhatsApp to complete your order.');
      return;
    }

    window.FlutterwaveCheckout({
      public_key:      flwKey,
      tx_ref:          pendingCheckoutOrder.id,
      amount:          pendingCheckoutOrder.totalNGN,
      currency:        'NGN',
      payment_options: 'card,banktransfer,ussd',
      subaccounts: [
        { id: process.env.NEXT_PUBLIC_FLUTTERWAVE_SUBACCOUNT_ID || '' },
      ],
      customer: {
        email:        pendingCheckoutOrder.customer.email,
        phone_number: pendingCheckoutOrder.customer.phone,
        name:         pendingCheckoutOrder.customer.fullName,
      },
      customizations: {
        title:       'Folsey Limited',
        description: `Order ${pendingCheckoutOrder.id} — Style. Elevated.`,
        logo:        '/images/logo.png',
      },
      callback: (response: { status: string; transaction_id: string }) => {
        if (response.status === 'successful') {
          handleFlutterwaveSuccess(response.transaction_id.toString());
        } else {
          setShowFailedAnim(true);
        }
      },
      onclose: () => {
        setIsFlutterwaveOpen(false);
      },
    });
  };

  const handleFailedComplete = () => {
    setShowFailedAnim(false);
    setIsFlutterwaveOpen(false);
  };

  const handleRetry = () => {
    setShowFailedAnim(false);
    setTimeout(() => launchFlutterwave(), 400);
  };

  if (!isFlutterwaveOpen || !pendingCheckoutOrder) return null;

  return (
    <>
      {/* Payment failed animation */}
      {showFailedAnim && (
        <PaymentFailedAnimation
          onComplete={handleFailedComplete}
          onRetry={handleRetry}
        />
      )}

      <div
        className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4"
        role="dialog"
        aria-label="Payment"
        style={{ visibility: showFailedAnim ? 'hidden' : 'visible' }}
      >
        <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#922B21] to-[#C0392B] px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <CreditCard size={20} />
              <h2 className="font-heading font-bold text-lg">Complete Payment</h2>
            </div>
            <button
              onClick={() => setIsFlutterwaveOpen(false)}
              className="text-white/80 hover:text-white transition-colors p-1"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Order summary */}
            <div className="bg-[#ffeaea] rounded-2xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Order ID</span>
                <span className="text-sm font-bold text-[#C0392B]">{pendingCheckoutOrder.id}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Items</span>
                <span className="text-sm font-semibold">
                  {pendingCheckoutOrder.items.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-red-200">
                <span className="font-heading font-bold text-[#1A1A1A]">Total</span>
                <div className="text-right">
                  <span className="font-heading font-bold text-xl text-[#C0392B]">
                    ₦{pendingCheckoutOrder.totalNGN.toLocaleString('en-NG')}
                  </span>
                  {activeCurrency === 'USD' && (
                    <p className="text-[10px] text-gray-400 mt-0.5">Payment processed in NGN</p>
                  )}
                </div>
              </div>
            </div>

            {/* Customer info */}
            <div className="text-sm space-y-1.5 text-gray-600 bg-gray-50 rounded-xl p-4">
              <p><span className="font-semibold text-[#1A1A1A]">Name: </span>{pendingCheckoutOrder.customer.fullName}</p>
              <p><span className="font-semibold text-[#1A1A1A]">Email: </span>{pendingCheckoutOrder.customer.email}</p>
              <p><span className="font-semibold text-[#1A1A1A]">Phone: </span>{pendingCheckoutOrder.customer.phone}</p>
            </div>

            {/* Payment methods */}
            <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
              <div className="flex items-center gap-1"><CreditCard size={12} /> Card</div>
              <div className="flex items-center gap-1"><Building2 size={12} /> Bank Transfer</div>
              <div className="flex items-center gap-1"><Smartphone size={12} /> USSD</div>
            </div>

            {/* Pay button */}
            <button
              onClick={launchFlutterwave}
              className="w-full bg-[#F5A623] hover:bg-[#d4901d] text-white font-bold py-4 rounded-full transition-all hover:shadow-lg text-sm flex items-center justify-center gap-2 active:scale-95"
            >
              <CreditCard size={16} />
              Pay ₦{pendingCheckoutOrder.totalNGN.toLocaleString('en-NG')}
            </button>

            {/* WhatsApp fallback */}
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi Folsey Limited! I want to complete my order ${pendingCheckoutOrder.id} for ${formatPrice(pendingCheckoutOrder.totalNGN)}. Please assist me.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 border border-[#25D366] text-[#25D366] hover:bg-[#25D366] hover:text-white font-semibold py-3 rounded-full transition-all text-sm"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Pay via WhatsApp instead
            </a>

            {/* Security badge */}
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <Shield size={12} className="text-green-500" />
              Secured by Flutterwave — 256-bit SSL encryption
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
