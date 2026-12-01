'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Heart } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const Footer: React.FC = () => {
  const { setActiveTab, whatsappNumber, storeAddress, showToast, setFilter } = useShop();
  const year = new Date().getFullYear();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;

    setNewsletterLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.error || 'Something went wrong. Try again.', 'warning');
        return;
      }

      if (data.alreadySubscribed) {
        showToast("You're already subscribed! 💌", 'info');
      } else {
        showToast('Subscribed! Thanks for joining 🎉', 'success');
        setNewsletterEmail('');
      }
    } catch {
      showToast('Could not subscribe right now. Try again later.', 'warning');
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <footer className="bg-[#1A1A1A] text-white pt-12 pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">

          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="mb-3">
              <p className="font-heading text-white font-bold text-xl tracking-wide">FOLSEY LIMITED</p>
              <p className="text-[#F5A623] text-[9px] font-bold tracking-[3px] uppercase mt-1">Style. Elevated.</p>
            </div>
            <p className="text-white/50 text-sm leading-relaxed mb-5">
              Premium fashion for every occasion — clothes, shoes, bags and accessories. Curated style delivered to your door.
            </p>
            {/* Social */}
            <div className="flex gap-2 flex-wrap">
              {[
                { label: 'Instagram', href: '#', icon: '📸' },
                { label: 'WhatsApp', href: `https://wa.me/${whatsappNumber}`, icon: '💬' },
                { label: 'Facebook', href: '#', icon: '👥' },
                { label: 'TikTok', href: '#', icon: '🎵' },
              ].map(({ label, href, icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" title={label}
                  className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-base hover:border-[#F5A623] hover:bg-[#F5A623]/10 transition-all active:scale-95">
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-4 pb-2 border-b border-[#C0392B]/40 text-sm">Quick Links</h4>
            <ul className="space-y-2">
              {[['Home','home'],['Shop','shop'],['About Us','about'],['Contact','contact'],['My Account','account'],['Wishlist','wishlist']].map(([label,tab]) => (
                <li key={label}>
                  <button onClick={() => setActiveTab(tab as Parameters<typeof setActiveTab>[0])} className="text-white/50 hover:text-[#F5A623] text-sm transition-colors hover:pl-1 text-left">
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-4 pb-2 border-b border-[#C0392B]/40 text-sm">Categories</h4>
            <ul className="space-y-2">
              {[
                { label: 'Women',       cat: 'women'       },
                { label: 'Men',         cat: 'men'         },
                { label: 'Shoes',       cat: 'shoes'       },
                { label: 'Bags',        cat: 'bags'        },
                { label: 'Accessories', cat: 'accessories' },
                { label: 'Kids',        cat: 'kids'        },
              ].map(({ label, cat }) => (
                <li key={label}>
                  <button
                    onClick={() => {
                      setFilter('category', cat);
                      setActiveTab('shop');
                    }}
                    className="text-white/50 hover:text-[#F5A623] text-sm transition-colors hover:pl-1 text-left"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-semibold text-white mb-4 pb-2 border-b border-[#C0392B]/40 text-sm">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-white/50 text-sm">
                <MapPin size={14} className="text-[#F5A623] mt-0.5 flex-shrink-0" />
                <span>{storeAddress}</span>
              </li>
              <li className="flex items-center gap-3 text-white/50 text-sm">
                <Phone size={14} className="text-[#F5A623] flex-shrink-0" />
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#F5A623] transition-colors">+{whatsappNumber}</a>
              </li>
              <li className="flex items-center gap-3 text-white/50 text-sm">
                <Mail size={14} className="text-[#F5A623] flex-shrink-0" />
                <a href="mailto:info@folseylimited.com" className="hover:text-[#F5A623] transition-colors">info@folseylimited.com</a>
              </li>
            </ul>
            {/* Newsletter */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-white/60 uppercase tracking-wide mb-2">Newsletter</p>
              <form onSubmit={handleNewsletterSubmit} className="flex">
                <input
                  id="newsletter-email"
                  name="newsletter-email"
                  type="email"
                  placeholder="your@email.com"
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  required
                  disabled={newsletterLoading}
                  className="flex-1 bg-white/10 border border-white/15 text-white placeholder-white/30 text-xs px-3 py-2.5 rounded-l-xl outline-none focus:border-[#C0392B] disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className="bg-[#C0392B] hover:bg-[#922B21] text-white font-bold text-xs px-3 py-2.5 rounded-r-xl transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {newsletterLoading ? '...' : 'Join'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/30">
          <p>© {year} Folsey Limited. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('privacy-policy')}
              className="hover:text-[#F5A623] transition-colors underline underline-offset-2"
            >
              Privacy Policy
            </button>
            <span>·</span>
            <button
              onClick={() => setActiveTab('privacy-policy')}
              className="hover:text-[#F5A623] transition-colors underline underline-offset-2"
            >
              Cookie Policy
            </button>
          </div>
          <p className="flex items-center gap-1">Made with <Heart size={10} className="text-[#C0392B] fill-[#C0392B]" /> in Nigeria</p>
        </div>
      </div>
    </footer>
  );
};
