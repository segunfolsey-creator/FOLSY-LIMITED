'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

// ── Animated total: count up whenever cartTotal changes ───────────────────────
function AnimatedTotal({ value, format, isUSD }: { value: number; format: (n: number) => string; isUSD: boolean }) {
  const [display, setDisplay] = useState(value);
  const prevRef  = useRef(value);
  const [flash,  setFlash]  = useState(false);

  useEffect(() => {
    if (value === prevRef.current) return;
    prevRef.current = value;

    setFlash(true);
    setTimeout(() => setFlash(false), 600);

    if (isUSD) {
      setDisplay(value);
      return;
    }

    const from     = display;
    const duration = 500;
    const start    = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span
      className={`font-heading text-xl text-[#C0392B] transition-all duration-300 ${flash ? 'scale-110 text-[#F5A623]' : 'scale-100'}`}
      style={{ display: 'inline-block' }}
    >
      {format(display)}
    </span>
  );
}

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen, setIsCartOpen, cart, removeFromCart,
    updateCartQuantity, cartTotal, formatPrice, setActiveTab, whatsappNumber,
    activeCurrency,
  } = useShop();

  const whatsappCheckout = () => {
    const lines = cart.map(i => `• ${i.product.name} × ${i.quantity} = ${formatPrice(i.product.priceNGN * i.quantity)}`).join('\n');
    const msg = encodeURIComponent(`Hi Folsey Limited! I'd like to order:\n\n${lines}\n\nTotal: ${formatPrice(cartTotal)}\n\nPlease confirm availability.`);
    window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
  };

  // Track which item IDs are "new" so we can animate them in
  const prevCartIds = useRef<Set<string>>(new Set());
  const [newItemIds, setNewItemIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const currentIds = new Set(cart.map(i => i.id));
    const fresh = new Set<string>();
    currentIds.forEach(id => {
      if (!prevCartIds.current.has(id)) fresh.add(id);
    });
    if (fresh.size > 0) {
      setNewItemIds(fresh);
      setTimeout(() => setNewItemIds(new Set()), 500);
    }
    prevCartIds.current = currentIds;
  }, [cart]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-label="Shopping cart"
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-out ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#922B21] to-[#C0392B] text-white flex-shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} />
            <h2 className="font-heading font-bold text-lg">Your Cart</h2>
            {cart.length > 0 && (
              <span className="bg-[#F5A623] text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center animate-count-up">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="hover:bg-white/20 p-1.5 rounded-full transition-all hover:rotate-90 duration-200"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 animate-fade-in">
              <ShoppingBag size={52} className="text-red-200 mb-4" />
              <h3 className="font-heading text-lg font-semibold text-gray-600 mb-1">Your cart is empty</h3>
              <p className="text-sm text-gray-400 mb-6">Discover our curated fashion collection</p>
              <button
                onClick={() => { setIsCartOpen(false); setActiveTab('shop'); }}
                className="bg-[#C0392B] text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-[#922B21] transition-all hover:scale-105 active:scale-95"
              >
                Shop Now
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item, i) => (
                <div
                  key={item.id}
                  className={`flex gap-3 p-3 bg-[#fff8f8] rounded-xl border border-red-50 transition-all duration-300 hover:border-red-200 hover:shadow-sm ${
                    newItemIds.has(item.id) ? 'animate-cart-item-in' : ''
                  }`}
                  style={{
                    animationDelay: newItemIds.has(item.id) ? `${i * 40}ms` : '0ms',
                  }}
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#fdeaea] to-[#fbd5d5] flex-shrink-0 overflow-hidden">
                    {item.product.images[0] ? (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">👗</div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-[#F5A623] font-bold uppercase tracking-wide truncate">{item.product.categoryName}</p>
                    <p className="text-sm font-semibold text-[#1A1A1A] leading-tight line-clamp-2">{item.product.name}</p>
                    {item.selectedColor && <p className="text-xs text-gray-400 mt-0.5">Color: {item.selectedColor}</p>}
                    {item.selectedSize  && <p className="text-xs text-gray-400">Size: {item.selectedSize}</p>}
                    <p className="text-sm font-bold text-[#C0392B] mt-1">
                      {formatPrice(item.product.priceNGN * item.quantity)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end justify-between gap-1">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-400 hover:text-red-600 transition-all hover:scale-110 active:scale-90 p-2 -mr-1"
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full border border-[#C0392B] text-[#C0392B] flex items-center justify-center hover:bg-[#C0392B] hover:text-white transition-all active:scale-90"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-bold w-5 text-center tabular-nums">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-full border border-[#C0392B] text-[#C0392B] flex items-center justify-center hover:bg-[#C0392B] hover:text-white transition-all active:scale-90"
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-4 py-4 border-t border-red-100 bg-[#fff8f8] flex-shrink-0 space-y-3 pb-safe animate-slide-up">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between font-bold items-center">
              <span className="font-heading text-base text-[#1A1A1A]">Total</span>
              <AnimatedTotal value={cartTotal} format={formatPrice} isUSD={activeCurrency === 'USD'} />
            </div>
            <p className="text-xs text-gray-400 text-center">Delivery fee calculated at checkout</p>
            <button
              onClick={() => { setIsCartOpen(false); setActiveTab('checkout'); }}
              className="w-full flex items-center justify-center gap-2 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-3 rounded-full transition-all hover:shadow-lg hover:shadow-red-300 hover:-translate-y-0.5 active:scale-95 text-sm"
            >
              Checkout <ArrowRight size={15} />
            </button>
            <button
              onClick={whatsappCheckout}
              className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-2.5 rounded-full transition-all hover:-translate-y-0.5 active:scale-95 text-sm"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Order via WhatsApp
            </button>
          </div>
        )}
      </div>
    </>
  );
};
