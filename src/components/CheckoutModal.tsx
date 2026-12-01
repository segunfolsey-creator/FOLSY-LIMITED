'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, MapPin, Truck, Tag, ShoppingBag, Navigation, Loader2, CheckCircle } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { CustomerInfo } from '@/types';

const COUPONS: Record<string, number> = { 'FOLSEY10': 0.10, 'STYLE20': 0.20, 'FIRSTORDER': 0.15 };

// Reverse geocode coordinates → address using OpenStreetMap Nominatim (free, no key)
async function reverseGeocode(lat: number, lon: number): Promise<{
  address: string; city: string; state: string; country: string;
}> {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
    { headers: { 'Accept-Language': 'en', 'User-Agent': 'FolseyLimited/1.0' } }
  );
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  const a = data.address || {};

  const road      = a.road || a.pedestrian || a.suburb || '';
  const houseNum  = a.house_number ? `${a.house_number} ` : '';
  const city      = a.city || a.town || a.village || a.county || '';
  const state     = a.state || '';
  const country   = a.country || 'Nigeria';
  const address   = `${houseNum}${road}`.trim();

  return { address, city, state, country };
}

export const CheckoutModal: React.FC = () => {
  const { cart, cartTotal, formatPrice, setActiveTab, initiateCheckout, whatsappNumber, storeAddress } = useShop();

  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('delivery');
  const [coupon,      setCoupon]      = useState('');
  const [discount,    setDiscount]    = useState(0);
  const [couponMsg,   setCouponMsg]   = useState('');
  const [form,        setForm]        = useState<CustomerInfo>({ fullName: '', email: '', phone: '', address: '', city: '', state: '', notes: '' });
  const [errors,      setErrors]      = useState<Partial<CustomerInfo>>({});

  // ── Location state ─────────────────────────────────────────────────────────
  const [locLoading,  setLocLoading]  = useState(false);
  const [locDetected, setLocDetected] = useState(false);
  const [locError,    setLocError]    = useState('');
  const [gpsLoading,  setGpsLoading]  = useState(false);
  const [gpsDetected, setGpsDetected] = useState(false);
  const ipFetched = useRef(false);

  const deliveryFee = fulfillment === 'delivery' ? 2500 : 0;
  const serviceFee  = 200;
  const discountAmt = Math.floor(cartTotal * discount);
  const total       = cartTotal - discountAmt + deliveryFee + serviceFee;

  // ── Auto-detect location silently on delivery selection ──────────────────
  useEffect(() => {
    if (ipFetched.current || fulfillment !== 'delivery') return;
    ipFetched.current = true;

    setLocLoading(true);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const result = await reverseGeocode(latitude, longitude);
            setForm(f => ({
              ...f,
              address: result.address || f.address,
              city:    result.city    || f.city,
              state:   result.state   || f.state,
            }));
            setGpsDetected(true);
            setLocDetected(true);
          } catch {
            detectFromIP();
          } finally {
            setLocLoading(false);
          }
        },
        () => {
          detectFromIP();
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 }
      );
    } else {
      detectFromIP();
    }
  }, [fulfillment]); // eslint-disable-line react-hooks/exhaustive-deps

  const detectFromIP = async () => {
    try {
      const res  = await fetch('/api/location');
      const data = await res.json();
      if (data.success && (data.city || data.state)) {
        setForm(f => ({
          ...f,
          city:  f.city  || data.city  || '',
          state: f.state || data.state || '',
        }));
        if (!data.local) setLocDetected(true);
      }
    } catch {
      // Silently ignore
    } finally {
      setLocLoading(false);
    }
  };

  const handleGPSLocation = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const result = await reverseGeocode(latitude, longitude);
          setForm(f => ({
            ...f,
            address: result.address || f.address,
            city:    result.city    || f.city,
            state:   result.state   || f.state,
          }));
          setGpsDetected(true);
          setLocError('');
        } catch {
          setLocError('Could not convert location. Please fill in manually.');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        setLocError('Location unavailable. Please fill in manually.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const applyCoupon = () => {
    const pct = COUPONS[coupon.toUpperCase().trim()];
    if (pct) { setDiscount(pct); setCouponMsg(`✓ ${pct * 100}% discount applied!`); }
    else      { setDiscount(0);  setCouponMsg('Invalid coupon code.'); }
  };

  const validate = () => {
    const e: Partial<CustomerInfo> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    if (fulfillment === 'delivery' && !form.address?.trim()) e.address = 'Delivery address required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    initiateCheckout(form, deliveryFee, discountAmt, fulfillment, serviceFee);
  };

  const whatsappOrder = () => {
    const lines = cart.map(i => `• ${i.product.name} × ${i.quantity}`).join('\n');
    const msg = encodeURIComponent(`Hi Folsey Limited! I want to place an order:\n\n${lines}\n\nTotal: ${formatPrice(total)}\n\nName: ${form.fullName}\nPhone: ${form.phone}\n${fulfillment === 'delivery' ? `Address: ${form.address}, ${form.city}, ${form.state}` : 'Pickup from store'}`);
    window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8F8] px-4">
        <div className="text-center">
          <ShoppingBag size={60} className="text-red-200 mx-auto mb-4" />
          <h2 className="font-heading text-2xl font-bold text-[#1A1A1A] mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some beautiful fashion items first.</p>
          <button onClick={() => setActiveTab('shop')} className="bg-[#C0392B] text-white px-6 py-3 rounded-full font-bold hover:bg-[#922B21] transition-colors">Browse Collection</button>
        </div>
      </div>
    );
  }

  const inp    = 'w-full border border-red-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all bg-white';
  const errCls = 'text-red-500 text-xs mt-1';

  return (
    <div className="min-h-screen bg-[#FFF8F8] px-4 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => setActiveTab('shop')} className="flex items-center gap-2 text-[#C0392B] text-sm font-semibold mb-6 hover:gap-3 transition-all">
          <ArrowLeft size={16} /> Continue Shopping
        </button>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ── Mobile-only pay bar ── */}
          <div className="lg:hidden bg-white rounded-2xl border border-red-50 shadow-sm p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500">Total</p>
              <p className="font-heading font-bold text-lg text-[#C0392B]">{formatPrice(total)}</p>
            </div>
            <button onClick={handleSubmit} className="flex-1 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-3 rounded-full transition-all text-sm active:scale-95">
              Pay with Flutterwave
            </button>
          </div>

          {/* Left — form */}
          <div className="lg:col-span-3 space-y-5">

            {/* Fulfillment */}
            <div className="bg-white rounded-2xl p-5 border border-red-50 shadow-sm">
              <h2 className="font-heading font-semibold text-[#1A1A1A] mb-4">Delivery Method</h2>
              <div className="grid grid-cols-2 gap-3">
                {([['delivery','Delivery',Truck,'₦2,500'],['pickup','Pickup',MapPin,'Free']] as const).map(([val,label,Icon,fee]) => (
                  <button key={val} onClick={() => setFulfillment(val)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-bold ${
                      fulfillment === val ? 'border-[#C0392B] bg-[#ffeaea] text-[#C0392B]' : 'border-gray-200 text-gray-600 hover:border-[#C0392B]'
                    }`}>
                    <Icon size={20} /><span>{label}</span><span className="text-xs font-normal text-gray-500">{fee}</span>
                  </button>
                ))}
              </div>
              {fulfillment === 'pickup' && (
                <p className="mt-3 text-xs text-gray-500 bg-red-50 p-3 rounded-xl">📍 Pickup location: {storeAddress}</p>
              )}
            </div>

            {/* Contact info */}
            <div className="bg-white rounded-2xl p-5 border border-red-50 shadow-sm space-y-4">
              <h2 className="font-heading font-semibold text-[#1A1A1A]">Contact Information</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Full Name *</label>
                  <input className={inp} placeholder="Your full name" value={form.fullName} onChange={e => setForm(f => ({...f, fullName: e.target.value}))} />
                  {errors.fullName && <p className={errCls}>{errors.fullName}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Phone *</label>
                  <input className={inp} placeholder="+234..." type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} />
                  {errors.phone && <p className={errCls}>{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Email *</label>
                <input className={inp} placeholder="you@email.com" type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
                {errors.email && <p className={errCls}>{errors.email}</p>}
              </div>

              {/* Delivery address section */}
              {fulfillment === 'delivery' && (
                <>
                  {/* Location detection banner */}
                  <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin size={14} className="text-[#C0392B] flex-shrink-0" />
                        {locLoading || gpsLoading ? (
                          <p className="text-xs text-gray-500 flex items-center gap-1.5">
                            <Loader2 size={11} className="animate-spin text-[#C0392B]" />
                            Detecting your location...
                          </p>
                        ) : gpsDetected ? (
                          <p className="text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle size={11} /> Address detected — check and edit if needed
                          </p>
                        ) : locDetected ? (
                          <p className="text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle size={11} /> City and state filled from your location
                          </p>
                        ) : (
                          <p className="text-xs text-gray-500">
                            Location not detected — please fill in your address below
                          </p>
                        )}
                        {locError && !locDetected && !gpsDetected && (
                          <p className="text-xs text-amber-600">{locError}</p>
                        )}
                      </div>
                      {!gpsDetected && !locLoading && !gpsLoading && (
                        <button
                          type="button"
                          onClick={handleGPSLocation}
                          className="flex items-center gap-1 text-[10px] font-bold text-[#C0392B] hover:underline flex-shrink-0"
                        >
                          <Navigation size={10} /> Use GPS
                        </button>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      📌 Location is only used to fill this form. Never stored separately.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Delivery Address *</label>
                    <input
                      className={inp}
                      placeholder="Street address, house number"
                      value={form.address}
                      onChange={e => setForm(f => ({...f, address: e.target.value}))}
                    />
                    {errors.address && <p className={errCls}>{errors.address}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">City</label>
                      <input
                        className={`${inp} ${locDetected || gpsDetected ? 'border-green-300 bg-green-50/30' : ''}`}
                        placeholder="City"
                        value={form.city}
                        onChange={e => setForm(f => ({...f, city: e.target.value}))}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">State</label>
                      <input
                        className={`${inp} ${locDetected || gpsDetected ? 'border-green-300 bg-green-50/30' : ''}`}
                        placeholder="State"
                        value={form.state}
                        onChange={e => setForm(f => ({...f, state: e.target.value}))}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Order Notes (optional)</label>
                <textarea className={`${inp} resize-none`} rows={2} placeholder="Special instructions, landmark, etc..." value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} />
              </div>
            </div>

            {/* Coupon */}
            <div className="bg-white rounded-2xl p-5 border border-red-50 shadow-sm">
              <h2 className="font-heading font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2"><Tag size={16} /> Coupon Code</h2>
              <div className="flex gap-2">
                <input className={`${inp} flex-1`} placeholder="Enter coupon code" value={coupon} onChange={e => setCoupon(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyCoupon()} />
                <button onClick={applyCoupon} className="bg-[#C0392B] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#922B21] transition-colors whitespace-nowrap">Apply</button>
              </div>
              {couponMsg && <p className={`text-xs mt-2 font-semibold ${discount > 0 ? 'text-green-600' : 'text-red-500'}`}>{couponMsg}</p>}
            </div>
          </div>

          {/* Right — order summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-5 border border-red-50 shadow-sm sticky top-24">
              <h2 className="font-heading font-semibold text-[#1A1A1A] mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4 pr-1">
                {cart.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#ffeaea] overflow-hidden flex-shrink-0">
                      {item.product.images[0]
                        ? <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />
                        : <div className="w-full h-full flex items-center justify-center text-lg">👗</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1A1A1A] line-clamp-2">{item.product.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold text-[#C0392B] whitespace-nowrap">{formatPrice(item.product.priceNGN * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-red-50 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
                {discountAmt > 0 && <div className="flex justify-between text-green-600 font-semibold"><span>Discount</span><span>-{formatPrice(discountAmt)}</span></div>}
                <div className="flex justify-between text-gray-500"><span>Delivery</span><span>{deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}</span></div>
                <div className="flex justify-between text-gray-500"><span>Service fee</span><span>{formatPrice(serviceFee)}</span></div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-red-50">
                  <span className="font-heading">Total</span>
                  <span className="text-[#C0392B] font-heading text-lg">{formatPrice(total)}</span>
                </div>
              </div>
              <button onClick={handleSubmit} className="w-full mt-5 hidden lg:block bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-3.5 rounded-full transition-all hover:shadow-lg hover:shadow-red-300 text-sm active:scale-95">
                Pay with Flutterwave
              </button>
              <button onClick={whatsappOrder} className="w-full mt-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 rounded-full transition-all text-sm flex items-center justify-center gap-2 active:scale-95">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Order via WhatsApp
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
