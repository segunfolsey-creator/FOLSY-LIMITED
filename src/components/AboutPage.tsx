'use client';

import React from 'react';
import { Heart, Star, Users, Award } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const AboutPage: React.FC = () => {
  const { setActiveTab } = useShop();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div
        className="text-white py-20 sm:py-28 px-4 text-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #1A1A1A 0%, #2d0a08 50%, #922B21 100%)',
          minHeight: '420px',
        }}
      >
        {/* Decorative overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />
        {/* Crimson bottom border glow */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F5A623]/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#F5A623]/5 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#F5A623]/20 border border-[#F5A623]/40 text-[#F5A623] text-xs font-bold tracking-[3px] uppercase px-4 py-2 rounded-full mb-6">
            <span>✦</span> Our Story
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black mb-6">Style. Elevated.</h1>
          <p className="text-white/80 text-lg leading-relaxed max-w-2xl mx-auto">
            Founded in Lagos, Folsey Limited brings premium fashion to everyone. We curate clothing, shoes, bags and accessories that elevate your everyday style.
          </p>
        </div>
      </div>

      {/* Story */}
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <p className="text-[#F5A623] text-xs font-bold tracking-[3px] uppercase mb-3">Our Mission</p>
            <h2 className="font-heading text-3xl font-bold text-[#1A1A1A] mb-5">Democratising Premium Fashion Across Africa</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              At Folsey Limited, we believe that every person deserves access to quality fashion. Our carefully curated collection spans women's clothing, men's clothing, shoes, bags, accessories and kids' wear — all selected with an eye for exceptional quality and enduring style.
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              From the vibrant markets of Lagos to doorsteps across Nigeria, we are on a mission to make premium fashion accessible, affordable, and inspiring. Each product we carry is chosen to help you look and feel your absolute best.
            </p>
            <button onClick={() => setActiveTab('shop')} className="bg-[#C0392B] text-white px-6 py-3 rounded-full font-bold hover:bg-[#922B21] transition-all hover:-translate-y-0.5 hover:shadow-lg text-sm">
              Shop the Collection
            </button>
          </div>

          {/* Logo showcase */}
          <div className="relative flex items-center justify-center">
            {/* Outer glow rings */}
            <div className="absolute w-80 h-80 rounded-full border border-[#F5A623]/20 animate-pulse" />
            <div className="absolute w-72 h-72 rounded-full border border-[#C0392B]/30 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute w-96 h-96 rounded-full bg-gradient-to-br from-[#C0392B]/10 via-[#F5A623]/5 to-transparent blur-2xl" />

            {/* Background card */}
            <div
              className="relative w-80 h-80 rounded-full flex items-center justify-center overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #1A1A1A 0%, #2d0a08 50%, #0d0505 100%)',
                boxShadow: '0 0 60px rgba(192,57,43,0.5), 0 0 120px rgba(245,166,35,0.15), inset 0 0 60px rgba(192,57,43,0.1)',
              }}
            >
              {/* Inner shimmer */}
              <div className="absolute inset-0 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F5A623]/10 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
              </div>

              {/* Rotating border */}
              <svg className="absolute inset-0 w-full h-full animate-spin" style={{ animationDuration: '12s' }} viewBox="0 0 320 320">
                <circle cx="160" cy="160" r="155" fill="none" stroke="url(#amberGrad)" strokeWidth="1.5" strokeDasharray="8 16" opacity="0.6" />
                <defs>
                  <linearGradient id="amberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5A623" stopOpacity="0" />
                    <stop offset="50%" stopColor="#F5A623" stopOpacity="1" />
                    <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Counter-rotating inner ring */}
              <svg className="absolute inset-0 w-full h-full animate-spin" style={{ animationDuration: '8s', animationDirection: 'reverse' }} viewBox="0 0 320 320">
                <circle cx="160" cy="160" r="140" fill="none" stroke="#C0392B" strokeWidth="0.5" strokeDasharray="4 20" opacity="0.4" />
              </svg>

              {/* Logo / brand text */}
              <div className="relative z-10 text-center animate-float px-8">
                <div className="font-heading text-white text-3xl font-black tracking-tight leading-tight"
                  style={{ textShadow: '0 0 30px rgba(245,166,35,0.6), 0 0 60px rgba(192,57,43,0.4)' }}
                >
                  Folsey
                  <br />
                  <span className="text-[#F5A623]">Limited</span>
                </div>
                <div className="mt-3 text-white/60 text-xs tracking-[4px] uppercase font-semibold">Style. Elevated.</div>
              </div>

              {/* Amber sparkle particles */}
              {[
                { top: '12%', left: '15%', size: 6, delay: '0s' },
                { top: '20%', left: '78%', size: 4, delay: '0.8s' },
                { top: '72%', left: '18%', size: 5, delay: '1.5s' },
                { top: '78%', left: '75%', size: 4, delay: '0.3s' },
                { top: '45%', left: '8%',  size: 3, delay: '2s'  },
                { top: '50%', left: '88%', size: 3, delay: '1.2s' },
              ].map((p, i) => (
                <div
                  key={i}
                  className="absolute rounded-full bg-[#F5A623] animate-pulse"
                  style={{
                    top: p.top, left: p.left,
                    width: p.size, height: p.size,
                    animationDelay: p.delay,
                    boxShadow: `0 0 ${p.size * 2}px rgba(245,166,35,0.8)`,
                  }}
                />
              ))}
            </div>

            {/* Bottom tag */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#922B21] to-[#C0392B] text-white text-[10px] font-bold tracking-[3px] uppercase px-5 py-1.5 rounded-full border border-[#F5A623]/30 whitespace-nowrap"
              style={{ boxShadow: '0 4px 20px rgba(192,57,43,0.4)' }}
            >
              ✦ Style · Quality · Expression ✦
            </div>
          </div>
        </div>

        {/* Value Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mb-16">
          {[
            {
              number: '01',
              icon: Heart,
              label: 'Quality Curated',
              desc: 'Every piece passes our strict quality standard before listing',
              iconBg: 'bg-[#C0392B]',
              labelColor: '#E74C3C',
              topAccent: 'from-[#C0392B] to-[#E74C3C]',
              sparkle: '✦',
            },
            {
              number: '02',
              icon: Star,
              label: 'Style First',
              desc: 'Trending designs that keep you ahead of every curve',
              iconBg: 'bg-[#F5A623]',
              labelColor: '#F5A623',
              topAccent: 'from-[#F5A623] to-[#fbbf24]',
              sparkle: '✦',
            },
            {
              number: '03',
              icon: Users,
              label: '1,000+ Customers',
              desc: 'A growing family of fashion lovers across Nigeria',
              iconBg: 'bg-[#C0392B]',
              labelColor: '#E74C3C',
              topAccent: 'from-[#C0392B] to-[#E74C3C]',
              sparkle: '👑',
            },
            {
              number: '04',
              icon: Award,
              label: 'Accessible',
              desc: 'Premium fashion at prices that make sense for everyone',
              iconBg: 'bg-[#F5A623]',
              labelColor: '#F5A623',
              topAccent: 'from-[#F5A623] to-[#fbbf24]',
              sparkle: '🏆',
            },
          ].map(({ number, icon: Icon, label, desc, iconBg, labelColor, topAccent, sparkle }) => (
            <div
              key={label}
              className="group relative overflow-hidden rounded-2xl p-5 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
              style={{
                background: 'linear-gradient(145deg, #1e0808 0%, #140505 60%, #0d0303 100%)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <span className="absolute top-3 left-3 text-[10px] font-bold tracking-widest" style={{ color: 'rgba(255,255,255,0.2)' }}>
                {number}
              </span>

              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${topAccent}`} />

              <div className="text-xl mb-3 mt-2 group-hover:scale-110 transition-transform duration-300 select-none">
                {sparkle}
              </div>

              <div className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                <Icon size={22} className="text-white" />
              </div>

              <h3 className="font-heading font-bold text-sm mb-2" style={{ color: labelColor }}>
                {label}
              </h3>

              <div className="flex items-center gap-1 mb-3">
                <div className={`h-px w-6 bg-gradient-to-r ${topAccent}`} />
                <span className="text-[8px]" style={{ color: labelColor }}>✦</span>
                <div className={`h-px w-6 bg-gradient-to-l ${topAccent}`} />
              </div>

              <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#922B21] to-[#C0392B] rounded-3xl p-8 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.05) 10px, rgba(255,255,255,0.05) 20px)' }} />
          <div className="relative z-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-3">Ready to elevate your wardrobe?</h2>
            <p className="text-white/80 mb-6">Discover our full collection of fashion, shoes, bags and accessories.</p>
            <button onClick={() => setActiveTab('shop')} className="bg-[#F5A623] hover:bg-[#d4860e] text-[#1A1A1A] font-bold px-8 py-3 rounded-full transition-all hover:-translate-y-0.5 text-sm">
              Shop Now ✦
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
