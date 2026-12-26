import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { NewsletterForm } from './newsletter-form';
import { SocialLinks } from './social-links';

const columns = [
  {
    title: 'Shop',
    links: [
      ['New in', '/shop?sort=newest'],
      ['Women', '/shop/women'],
      ['Men', '/shop/men'],
      ['Shoes', '/shop/shoes'],
      ['Bags', '/shop/bags'],
      ['Kids', '/shop/kids'],
      ['Sale', '/sale'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['Track an order', '/track'],
      ['Delivery & returns', '/help'],
      ['Size guide', '/help#sizes'],
      ['Contact us', '/help#contact'],
    ],
  },
  {
    title: 'FOLSY',
    links: [
      ['About us', '/about'],
      ['Privacy policy', '/privacy'],
      ['Terms of sale', '/terms'],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-24 bg-night text-white/75">
      <div className="danfo-stripe h-3.5" aria-hidden />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-md">
          <p className="text-3xl font-extrabold font-wide text-white">FOLSY</p>
          <p className="mt-3 text-sm leading-relaxed">
            Clothing, shoes and accessories for women, men and kids. Shipped from Lagos to all 36 states and the FCT.
          </p>
          
          {/* Social Media Links */}
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-white">Follow Us</p>
            <SocialLinks size={22} className="text-white/70" />
          </div>

          <div className="mt-8">
            <p className="text-sm font-semibold text-white">Get new arrivals and private sales first</p>
            <NewsletterForm />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold text-white">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x py-6">
          {/* Business Registration Info */}
          <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <div className="flex items-center gap-2">
              <svg className="size-4 text-danfo" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V7.3l7-3.11v8.8z"/>
              </svg>
              <span className="text-white/90">
                <strong className="text-white">RC XXXXXX</strong> - Registered with CAC
              </span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="size-4 text-danfo" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/>
              </svg>
              <span className="text-white/90">TIN: <strong className="text-white">XXXXXXXX-XXXX</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="size-4 text-danfo" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
              </svg>
              <span className="text-white/90">SSL Secured</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="size-4 text-danfo" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 14V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zm-9-1c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13-6v11c0 1.1-.9 2-2 2H4v-2h17V7h2z"/>
              </svg>
              <span className="text-white/90">VAT Registered</span>
            </div>
          </div>

          {/* Copyright and Payment Info */}
          <div className="flex flex-col gap-3 border-t border-white/10 pt-4 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {siteConfig.legalName}, Lagos, Nigeria. All rights reserved.</p>
            <p>We accept Visa, Mastercard, Verve, bank transfer and USSD. Payment required before delivery.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
