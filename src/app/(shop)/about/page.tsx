import type { Metadata } from 'next';
import Image from 'next/image';
import { ButtonLink } from '@/components/ui/button';
import { SocialMediaSection } from '@/components/layout/social-links';

export const metadata: Metadata = { 
  title: 'About us', 
  description: 'FOLSY LIMITED (RC XXXXXX) - A registered Nigerian company selling fashion, electricals and general merchandise with delivery to every state in Nigeria.' 
};

export default function AboutPage() {
  return (
    <div className="container-x py-10">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-5xl font-extrabold font-wide sm:text-6xl">Made for how Lagos dresses</h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-ink-soft">
            <p>FOLSY started with a simple frustration: good clothes in Nigeria were either imported at silly prices or impossible to return. We fixed both.</p>
            <p>We pick pieces that handle the heat, the traffic and the owambe. Then we price them fairly, deliver them fast, and take them back without a fight if they do not fit.</p>
          </div>
          <ButtonLink href="/shop?sort=newest" size="lg" className="mt-8">See what&apos;s new</ButtonLink>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-xs bg-mist">
          <Image src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&h=1500&q=80" alt="Inside a clothing store with rails of shirts" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>
      
      <dl className="mt-20 grid gap-px overflow-hidden rounded-xs bg-line sm:grid-cols-3">
        {[
          ['37', 'States and the FCT we deliver to'],
          ['14 days', 'To return anything that does not fit'],
          ['Next day', 'Express delivery inside Lagos'],
        ].map(([n, l]) => (
          <div key={l} className="bg-paper p-8">
            <dt className="sr-only">{l}</dt>
            <dd className="text-4xl font-extrabold font-wide">{n}</dd>
            <dd className="mt-2 text-ink-soft">{l}</dd>
          </div>
        ))}
      </dl>

      {/* Business Information Section */}
      <div className="mt-20 grid gap-8 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-paper p-8">
          <h2 className="mb-6 text-2xl font-bold">Our Company</h2>
          <div className="space-y-4 text-sm leading-relaxed text-ink-soft">
            <div className="flex items-start gap-3">
              <svg className="mt-0.5 size-5 shrink-0 text-adire" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V7.3l7-3.11v8.8z"/>
              </svg>
              <div>
                <p className="font-semibold text-ink">Registered Business</p>
                <p><strong>FOLSY LIMITED</strong> - Fully registered with the Corporate Affairs Commission (CAC)</p>
                <p className="mt-1 text-xs font-mono">RC XXXXXX</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <svg className="mt-0.5 size-5 shrink-0 text-adire" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/>
              </svg>
              <div>
                <p className="font-semibold text-ink">Tax Compliant</p>
                <p>Registered with Federal Inland Revenue Service (FIRS)</p>
                <p className="mt-1 text-xs font-mono">TIN: XXXXXXXX-XXXX</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <svg className="mt-0.5 size-5 shrink-0 text-adire" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              <div>
                <p className="font-semibold text-ink">Head Office</p>
                <p>Lagos, Nigeria</p>
                <p className="mt-1">Nationwide delivery to all 36 states and FCT</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <svg className="mt-0.5 size-5 shrink-0 text-adire" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
              </svg>
              <div>
                <p className="font-semibold text-ink">Secure & Trusted</p>
                <p>SSL encrypted, PCI compliant payment processing</p>
                <p className="mt-1">Partnered with Paystack & Flutterwave</p>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Section */}
        <SocialMediaSection />
      </div>

      {/* Values Section */}
      <div className="mt-20">
        <h2 className="mb-10 text-center text-3xl font-bold">What We Stand For</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: (
                <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              title: 'Quality Guaranteed',
              description: 'Every item is carefully selected and inspected before shipping to ensure you get the best quality.'
            },
            {
              icon: (
                <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              title: 'Fair Pricing',
              description: 'No hidden costs, no inflated prices. Just honest pricing with delivery calculated based on your location.'
            },
            {
              icon: (
                <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              ),
              title: 'Fast Delivery',
              description: 'Next-day delivery in Lagos, 2-5 days nationwide. Track your order every step of the way.'
            },
            {
              icon: (
                <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              ),
              title: 'Easy Returns',
              description: '14-day return policy. If it does not fit or you change your mind, returning is hassle-free.'
            },
            {
              icon: (
                <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              ),
              title: 'Customer First',
              description: 'Real people, real support. Chat with us on WhatsApp or email anytime you need help.'
            },
            {
              icon: (
                <svg className="size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              ),
              title: 'Nigerian Made',
              description: 'Built for Nigeria by Nigerians. We understand the market, the fashion, and what you need.'
            },
          ].map((value) => (
            <div key={value.title} className="rounded-lg border border-line bg-paper p-6 transition hover:border-adire">
              <div className="mb-4 text-adire">{value.icon}</div>
              <h3 className="mb-2 text-lg font-semibold">{value.title}</h3>
              <p className="text-sm text-ink-soft">{value.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
