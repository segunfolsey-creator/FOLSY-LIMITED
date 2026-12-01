'use client';

import React, { useState } from 'react';
import { CheckCircle, Package, Truck, MapPin, Home } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { PaymentSuccessAnimation } from './PaymentSuccessAnimation';

export const OrderConfirmationPage: React.FC = () => {
  const { lastPlacedOrder, setActiveTab, formatPrice, whatsappNumber } = useShop();

  // Show animation only when payment was just confirmed (status = 'processing')
  // 'placed' status means WhatsApp order — no animation
  const [showAnimation, setShowAnimation] = useState(
    () => lastPlacedOrder?.status === 'processing'
  );

  if (!lastPlacedOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">No order found.</p>
          <button onClick={() => setActiveTab('shop')} className="bg-[#C0392B] text-white px-6 py-3 rounded-full font-bold">Back to Shop</button>
        </div>
      </div>
    );
  }

  const o = lastPlacedOrder;
  const whatsappMsg = encodeURIComponent(`Hi Folsey Limited! I just placed order ${o.id}. Please confirm my order. Thank you!`);

  return (
    <>
      {/* Payment success animation — plays once then auto-dismisses */}
      {showAnimation && (
        <PaymentSuccessAnimation onComplete={() => setShowAnimation(false)} />
      )}

      <div className="min-h-screen bg-[#FFF8F8] px-4 py-10">
        <div className="max-w-2xl mx-auto">

          {/* Success header */}
          <div className="text-center mb-8 animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <CheckCircle size={40} className="text-green-500" />
            </div>
            <h1 className="font-heading text-3xl font-bold text-[#1A1A1A] mb-2">Order Confirmed! 🎊</h1>
            <p className="text-gray-600">Thank you for shopping with Folsey Limited. Your order is being processed.</p>
            <div className="inline-flex items-center gap-2 bg-[#ffeaea] text-[#C0392B] text-sm font-bold px-4 py-2 rounded-full mt-3">
              Order ID: {o.id}
            </div>
          </div>

          {/* Order items */}
          <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-5 mb-4 animate-slide-up">
            <h2 className="font-heading font-semibold text-[#1A1A1A] mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {o.items.map(item => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#ffeaea] overflow-hidden flex-shrink-0">
                    {item.product.images[0]
                      ? <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />
                      : <div className="w-full h-full flex items-center justify-center">👗</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A1A] truncate">{item.product.name}</p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-[#C0392B]">{formatPrice(item.product.priceNGN * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-red-50 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(o.subtotalNGN)}</span></div>
              {o.discountNGN > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(o.discountNGN)}</span></div>}
              <div className="flex justify-between text-gray-500"><span>Delivery</span><span>{o.shippingNGN === 0 ? 'Free' : formatPrice(o.shippingNGN)}</span></div>
              <div className="flex justify-between text-gray-500"><span>Service fee</span><span>{formatPrice(o.serviceFeeNGN)}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-red-50">
                <span className="font-heading">Total Paid</span>
                <span className="text-[#C0392B] font-heading text-lg">{formatPrice(o.totalNGN)}</span>
              </div>
            </div>
          </div>

          {/* Delivery info */}
          <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-5 mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="font-heading font-semibold text-[#1A1A1A] mb-4 flex items-center gap-2">
              {o.fulfillmentType === 'delivery'
                ? <Truck size={16} className="text-[#C0392B]" />
                : <MapPin size={16} className="text-[#C0392B]" />}
              {o.fulfillmentType === 'delivery' ? 'Delivery Details' : 'Pickup Details'}
            </h2>
            <div className="text-sm space-y-1.5 text-gray-600">
              <p><span className="font-semibold text-[#1A1A1A]">Name: </span>{o.customer.fullName}</p>
              <p><span className="font-semibold text-[#1A1A1A]">Email: </span>{o.customer.email}</p>
              <p><span className="font-semibold text-[#1A1A1A]">Phone: </span>{o.customer.phone}</p>
              {o.fulfillmentType === 'delivery' && o.customer.address && (
                <p className="break-words">
                  <span className="font-semibold text-[#1A1A1A]">Address: </span>
                  {[o.customer.address, o.customer.city, o.customer.state].filter(Boolean).join(', ')}
                </p>
              )}
              {o.trackingNumber && (
                <p><span className="font-semibold text-[#1A1A1A]">Tracking: </span><span className="text-[#C0392B] font-bold">{o.trackingNumber}</span></p>
              )}
              {o.estimatedDeliveryDate && (
                <p>
                  <span className="font-semibold text-[#1A1A1A]">Est. Delivery: </span>
                  {new Date(o.estimatedDeliveryDate).toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Package size={20} className="text-amber-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-800">
                Status: {o.status.charAt(0).toUpperCase() + o.status.slice(1)}
              </p>
              <p className="text-xs text-amber-700">We'll contact you via WhatsApp with updates.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 rounded-full transition-all text-sm active:scale-95"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Confirm on WhatsApp
            </a>
            <button
              onClick={() => setActiveTab('shop')}
              className="flex-1 flex items-center justify-center gap-2 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-3 rounded-full transition-all text-sm active:scale-95"
            >
              <Home size={16} /> Continue Shopping
            </button>
          </div>

        </div>
      </div>
    </>
  );
};
