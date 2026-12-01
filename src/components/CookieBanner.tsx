'use client';

import React, { useEffect, useState } from 'react';
import { Cookie, X, Shield, ChevronRight } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

const CONSENT_KEY = 'fl_cookie_consent';

export const CookieBanner: React.FC = () => {
  const { setActiveTab } = useShop();
  const [visible,  setVisible]  = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) {
      const t = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[150] px-3 pb-3 sm:px-4 sm:pb-4 animate-slide-up"
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
    >
      <div className="max-w-4xl mx-auto bg-[#1A1A1A] border border-[#C0392B]/30 rounded-2xl shadow-2xl overflow-hidden">

        {/* Main content */}
        <div className="px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-4">
            {/* Icon */}
            <div className="w-10 h-10 rounded-xl bg-[#C0392B]/20 border border-[#C0392B]/30 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Cookie size={20} className="text-[#F5A623]" />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <h3 className="font-heading font-bold text-white text-sm sm:text-base mb-1">
                We use cookies &amp; analytics
              </h3>
              <p className="text-white/60 text-xs sm:text-sm leading-relaxed">
                Folsey Limited uses cookies and anonymous analytics to improve your shopping experience.
                We <strong className="text-white/80">never sell your data</strong> and we
                <strong className="text-white/80"> do not use advertising trackers</strong>.
                Our analytics help us understand what you love so we can serve you better.
              </p>

              {/* Expanded details */}
              {expanded && (
                <div className="mt-3 space-y-2 animate-fade-in">
                  <div className="bg-white/5 rounded-xl p-4 text-xs text-white/70 space-y-2">
                    <p className="font-bold text-white/90 mb-2">What we collect:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        ['🔒 Strictly Necessary', 'Shopping cart, account login, order processing'],
                        ['📊 Anonymous Analytics', 'Pages viewed, products browsed, time on site (no personal IDs)'],
                        ['📍 Location (checkout only)', 'City & state to pre-fill delivery address — never stored separately'],
                        ['⚙️ Preferences', 'Theme, currency, sort order — stored only on your device'],
                      ].map(([title, desc]) => (
                        <div key={title} className="bg-white/5 rounded-lg p-2.5">
                          <p className="font-semibold text-white/90 text-[11px] mb-0.5">{title}</p>
                          <p className="text-[10px] text-white/50 leading-relaxed">{desc}</p>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-white/10 pt-3 mt-2">
                      <p className="text-[11px] text-white/50 leading-relaxed">
                        ℹ️ <strong className="text-white/70">Important:</strong> Anonymous analytics data is collected regardless of your choice below, on the basis of our legitimate business interest in improving our services. This data cannot identify you personally. By using our website, you acknowledge this collection takes place.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Toggle details + Privacy Policy link */}
              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => setExpanded(o => !o)}
                  className="text-[#F5A623] text-xs font-semibold hover:underline flex items-center gap-1"
                >
                  {expanded ? 'Show less' : 'More details'}
                  <ChevronRight size={12} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
                </button>
                <button
                  onClick={() => { setVisible(false); setActiveTab('privacy-policy'); }}
                  className="flex items-center gap-1 text-white/40 hover:text-white/60 text-xs transition-colors"
                >
                  <Shield size={11} /> Privacy Policy
                </button>
              </div>
            </div>

            {/* Dismiss (X) */}
            <button
              onClick={handleDecline}
              className="p-1.5 text-white/40 hover:text-white transition-colors flex-shrink-0"
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 mt-4 sm:mt-3 sm:justify-end">
            <button
              onClick={handleDecline}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-white/60 border border-white/20 rounded-full hover:border-white/40 hover:text-white transition-all active:scale-95"
            >
              Decline Optional
            </button>
            <button
              onClick={handleAccept}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold bg-[#C0392B] hover:bg-[#922B21] text-white rounded-full transition-all hover:shadow-lg active:scale-95"
            >
              Accept All Cookies ✓
            </button>
          </div>
        </div>

        {/* Legal footnote */}
        <div className="bg-white/5 px-5 py-2 sm:px-6 border-t border-white/10">
          <p className="text-[10px] text-white/30 text-center">
            Governed by the Nigeria Data Protection Act (NDPA) 2023 · Folsey Limited, Lagos, Nigeria
          </p>
        </div>
      </div>
    </div>
  );
};
