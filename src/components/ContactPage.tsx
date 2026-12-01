'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export const ContactPage: React.FC = () => {
  const { whatsappNumber, storeAddress, showToast } = useShop();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = encodeURIComponent(`Hi Folsey Limited!\n\nName: ${form.name}\nEmail: ${form.email}\nSubject: ${form.subject}\n\nMessage:\n${form.message}`);
    window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
    setSent(true);
    showToast('Message sent via WhatsApp! ✓', 'success');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  const inp = 'w-full border border-red-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-red-100 transition-all bg-white';

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div
        className="text-white py-16 px-4 text-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1A1A1A 0%, #2d0a08 50%, #922B21 100%)' }}
      >
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.05) 10px, rgba(255,255,255,0.05) 20px)' }} />
        <div className="relative z-10">
          <p className="text-[#F5A623] text-xs font-bold tracking-[3px] uppercase mb-3">Get in Touch</p>
          <h1 className="font-heading text-4xl font-black">Contact Us</h1>
          <p className="text-white/80 mt-3">We'd love to hear from you. Reach out via WhatsApp or email.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Contact info */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#1A1A1A] mb-4">Get in Touch</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                Have a question about our products, need styling advice, or just want to say hello? We're always happy to chat!
              </p>
            </div>
            {[
              { icon: Phone, label: 'WhatsApp / Phone', value: `+${whatsappNumber}`, href: `https://wa.me/${whatsappNumber}` },
              { icon: Mail, label: 'Email', value: 'hello@folseylimited.com', href: 'mailto:hello@folseylimited.com' },
              { icon: MapPin, label: 'Location', value: storeAddress, href: '#' },
            ].map(({ icon: Icon, label, value, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-red-50 hover:border-[#C0392B] hover:shadow-md transition-all group">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0 group-hover:bg-[#C0392B] transition-colors">
                  <Icon size={18} className="text-[#C0392B] group-hover:text-white transition-colors" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-0.5">{label}</p>
                  <p className="text-sm font-semibold text-[#1A1A1A]">{value}</p>
                </div>
              </a>
            ))}

            {/* WhatsApp CTA */}
            <a
              href={`https://wa.me/${whatsappNumber}?text=Hi%20Folsey%20Limited!%20I%20have%20an%20enquiry.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3.5 rounded-full transition-all text-sm w-full"
            >
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-6">
              <h2 className="font-heading text-xl font-bold text-[#1A1A1A] mb-5">Send a Message</h2>
              {sent ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-3">🎉</div>
                  <h3 className="font-heading text-lg font-bold text-[#1A1A1A] mb-2">Message Sent!</h3>
                  <p className="text-gray-500 text-sm mb-4">Your message was forwarded to our WhatsApp. We'll respond shortly!</p>
                  <button onClick={() => setSent(false)} className="text-[#C0392B] font-bold text-sm hover:underline">Send another message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Name *</label>
                      <input className={inp} placeholder="Your name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Email *</label>
                      <input className={inp} type="email" placeholder="you@email.com" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Subject *</label>
                    <input className={inp} placeholder="What is this about?" value={form.subject} onChange={e => setForm(f => ({...f, subject: e.target.value}))} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block mb-1">Message *</label>
                    <textarea className={`${inp} resize-none`} rows={5} placeholder="Write your message here..." value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} required />
                  </div>
                  <button type="submit" className="w-full flex items-center justify-center gap-2 bg-[#C0392B] hover:bg-[#922B21] text-white font-bold py-3.5 rounded-full transition-all hover:shadow-lg hover:shadow-red-200 text-sm">
                    <Send size={16} /> Send via WhatsApp
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
