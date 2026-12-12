import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { NewsletterForm } from './newsletter-form';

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
    title: 'FOLSEY',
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
          <p className="text-3xl font-extrabold font-wide text-white">FOLSEY</p>
          <p className="mt-3 text-sm leading-relaxed">
            Clothing, shoes and accessories for women, men and kids. Shipped from Lagos to all 36 states and the FCT.
          </p>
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
        <div className="container-x flex flex-col gap-3 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.legalName}, Lagos, Nigeria.</p>
          <p>We accept Pay on delivery, Visa, Mastercard, Verve, bank transfer and USSD.</p>
        </div>
      </div>
    </footer>
  );
}
