'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShoppingBag, ArrowRight, Star } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

// ── Animated number counter ────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1800, startOnMount = true) {
  const [count, setCount] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (!startOnMount || started.current) return;
    started.current = true;
    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, startOnMount]);

  return count;
}

// ── Stat counter tile ─────────────────────────────────────────────────────────
function StatCounter({ num, suffix = '', label }: { num: number; suffix?: string; label: string }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const count = useCountUp(num, 1600, visible);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="text-center">
      <div className="font-heading text-2xl font-bold text-[#F5A623] tabular-nums">
        {count}{suffix}
      </div>
      <div className="text-white/60 text-xs tracking-wide uppercase">{label}</div>
    </div>
  );
}

// ── Floating fashion particles ─────────────────────────────────────────────────
const PARTICLES = [
  { symbol: '👗', size: 'text-lg',  top: '12%',  left: '8%',  dur: '7s',  delay: '0s'   },
  { symbol: '✦',  size: 'text-sm',  top: '25%',  left: '85%', dur: '9s',  delay: '1.2s' },
  { symbol: '👠', size: 'text-base',top: '65%',  left: '6%',  dur: '11s', delay: '0.5s' },
  { symbol: '✦',  size: 'text-xs',  top: '80%',  left: '78%', dur: '8s',  delay: '2s'   },
  { symbol: '👜', size: 'text-sm',  top: '45%',  left: '92%', dur: '10s', delay: '0.8s' },
  { symbol: '◆',  size: 'text-xs',  top: '18%',  left: '55%', dur: '12s', delay: '1.8s' },
  { symbol: '🛍️', size: 'text-base',top: '88%',  left: '40%', dur: '9s',  delay: '0.3s' },
  { symbol: '💍', size: 'text-xs',  top: '35%',  left: '20%', dur: '13s', delay: '2.5s' },
];

export const HeroSection: React.FC = () => {
  const { setActiveTab, whatsappNumber } = useShop();
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=Hi%20Folsey%20Limited!%20I%20saw%20your%20website%20and%20would%20love%20to%20browse%20your%20collection.`;

  return (
    <section
      className="relative min-h-[100svh] flex flex-col overflow-hidden hero-bg"
      style={{
        backgroundImage: 'url(/images/hero-model.avif)',
      }}
    >
      {/* Crimson overlay — darker on left where text is, lighter on right */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#2d0000]/90 via-[#5a0a0a]/75 to-[#922B21]/50" />
      {/* Bottom fade for smooth transition into products */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#2d0000]/80 to-transparent" />
      {/* Warm amber glow */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-transparent to-[#F5A623]/5 pointer-events-none" />

      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 fashion-pattern opacity-15 pointer-events-none" />

      {/* Amber radial glow */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#F5A623]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />

      {/* ── Floating fashion particles ─────────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className={`absolute ${p.size} select-none animate-particle-float opacity-40`}
            style={{
              top: p.top,
              left: p.left,
              '--dur': p.dur,
              animationDelay: p.delay,
              color: i % 3 === 0 ? '#F5A623' : 'rgba(255,255,255,0.7)',
            } as React.CSSProperties}
          >
            {p.symbol}
          </span>
        ))}
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center py-16 lg:py-24 relative z-10">

        {/* ── Content ─────────────────────────────────────────────────────── */}
        <div className="text-white order-2 lg:order-1 animate-page-in">
          <div
            className="inline-flex items-center gap-2 bg-[#F5A623]/20 border border-[#F5A623]/40 text-[#ffd080] text-xs font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-6"
            style={{ animationDelay: '0.1s' }}
          >
            <span>✦</span> Style. Elevated.
          </div>

          <h1
            className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08] mb-6 animate-page-in"
            style={{ animationDelay: '0.15s' }}
          >
            Dress to<br />
            <span className="text-[#F5A623]">Impress.</span>
          </h1>

          <p
            className="text-white/80 text-lg leading-relaxed mb-8 max-w-md animate-page-in"
            style={{ animationDelay: '0.25s' }}
          >
            Premium fashion for every occasion — from everyday elegance to statement pieces.
            Clothes, shoes, bags &amp; accessories curated for the modern wardrobe.
          </p>

          {/* CTA buttons */}
          <div
            className="flex flex-wrap gap-3 mb-10 animate-page-in"
            style={{ animationDelay: '0.35s' }}
          >
            <button
              onClick={() => setActiveTab('shop')}
              className="flex items-center gap-2 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold px-6 py-3 rounded-full transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[#C0392B]/30 active:scale-95 text-sm uppercase tracking-wide"
            >
              <ShoppingBag size={16} /> Shop Now
            </button>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold px-6 py-3 rounded-full transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-green-500/30 active:scale-95 text-sm uppercase tracking-wide"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Chat with Us
            </a>
            <button
              onClick={() => setActiveTab('about')}
              className="flex items-center gap-2 border border-white/30 hover:border-white/60 text-white font-bold px-6 py-3 rounded-full transition-all hover:-translate-y-1 active:scale-95 text-sm uppercase tracking-wide"
            >
              Our Story <ArrowRight size={14} />
            </button>
          </div>

          {/* ── Animated stat counters ──────────────────────────────────────── */}
          <div
            className="flex flex-wrap gap-x-6 gap-y-3 pt-6 border-t border-white/15 animate-page-in"
            style={{ animationDelay: '0.45s' }}
          >
            <StatCounter num={1200} suffix="+" label="Products" />
            <StatCounter num={5000} suffix="+" label="Happy Customers" />
            <StatCounter num={80}   suffix="+"  label="Brands" />
            <div className="text-center">
              <div className="font-heading text-2xl font-bold text-[#F5A623]">4.9★</div>
              <div className="text-white/60 text-xs tracking-wide uppercase">Average Rating</div>
            </div>
          </div>
        </div>

        {/* ── Logo / Hero image ────────────────────────────────────────────── */}
        <div className="flex justify-center lg:justify-end order-1 lg:order-2">
          <div className="relative w-52 h-52 sm:w-72 sm:h-72 lg:w-96 lg:h-96 animate-float">
            {/* Pulsing ring */}
            <div className="absolute inset-0 rounded-full border-2 border-[#F5A623]/20 animate-pulse" />
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F5A623]/30 to-[#C0392B]/30 blur-2xl" />
            <div className="absolute inset-2 rounded-full border-2 border-[#F5A623]/30" />
            <div className="absolute inset-6 rounded-full border border-white/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <img
                src="/images/logo.png"
                alt="Folsey Limited"
                className="w-56 h-56 sm:w-72 sm:h-72 lg:w-80 lg:h-80 object-contain drop-shadow-2xl rounded-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Review strip ────────────────────────────────────────────────────── */}
      <div className="relative z-10 border-t border-white/10 bg-white/5 backdrop-blur-sm py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center gap-6 sm:gap-10">
          {[
            { name: 'Amara O.',  text: 'Absolutely stunning quality!',     rating: 5 },
            { name: 'Tunde B.',  text: 'Love the style and selection.',     rating: 5 },
            { name: 'Chisom N.', text: "Best fashion store I've found!",    rating: 5 },
          ].map(({ name, text, rating }, i) => (
            <div
              key={name}
              className="flex items-center gap-2 text-white/80 animate-page-in"
              style={{ animationDelay: `${0.6 + i * 0.12}s` }}
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F5A623] to-[#C0392B] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {name[0]}
              </div>
              <div>
                <div className="flex gap-0.5">
                  {Array.from({ length: rating }).map((_, idx) => (
                    <Star key={idx} size={10} className="fill-[#F5A623] text-[#F5A623]" />
                  ))}
                </div>
                <p className="text-xs italic">"{text}" — {name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
