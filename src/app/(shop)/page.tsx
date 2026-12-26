import Image from 'next/image';
import Link from 'next/link';
import { RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { ProductGrid } from '@/components/product/product-card';
import { ProductRail } from '@/components/product/product-rail';
import { Countdown } from '@/components/product/countdown';
import { RecentlyViewed } from '@/components/product/recently-viewed';
import { ButtonLink } from '@/components/ui/button';
import { Price } from '@/components/ui/bits';
import { discountPercent } from '@/lib/format';
import { getBestSellers, getCategories, getFlashDeals, getNewArrivals, getSaleItems } from '@/server/catalog';

const HERO = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&h=1500&q=80';

export default async function HomePage() {
  const [categories, flash, newIn, best, sale] = await Promise.all([
    getCategories(),
    getFlashDeals(4),
    getNewArrivals(8),
    getBestSellers(10),
    getSaleItems(10),
  ]);
  const dealEnds = flash[0]?.saleEndsAt;

  const jsonLdOrg = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'FOLSY',
    url: 'https://folsylimited.com',
    logo: 'https://folsylimited.com/opengraph-image',
    sameAs: [
      'https://www.instagram.com/folsylimited',
      'https://x.com/toluraymon12193',
      'https://www.tiktok.com/@segunoluwole37',
      'https://youtube.com/@folsylimited',
    ],
  };

  const jsonLdSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'FOLSY',
    url: 'https://folsylimited.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://folsylimited.com/shop?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Do you deliver to my state?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes, FOLSY delivers to all 36 states in Nigeria. Enter your address at checkout and your delivery fee will be calculated automatically.' },
      },
      {
        '@type': 'Question',
        name: 'How long does delivery take?',
        acceptedAnswer: { '@type': 'Answer', text: 'Orders to Lagos are delivered next day if placed before 2 pm. Delivery to other states takes 2–5 working days.' },
      },
      {
        '@type': 'Question',
        name: 'What payment methods do you accept?',
        acceptedAnswer: { '@type': 'Answer', text: 'We accept card payments, bank transfer and USSD. Payment is required before your order is dispatched — we do not offer pay on delivery.' },
      },
      {
        '@type': 'Question',
        name: 'Can I return a product?',
        acceptedAnswer: { '@type': 'Answer', text: 'We have a no-refund policy. Please check sizes and product details carefully before placing your order.' },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSite) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }} />

      {/* Hero: the season's look on the left, live flash deals on the right */}
      <section className="container-x pt-4 lg:pt-6">
        <div className="grid gap-3 lg:grid-cols-12 lg:gap-4">
          <div className="relative flex min-h-[520px] flex-col justify-end overflow-hidden rounded-xs bg-mist lg:col-span-8 lg:min-h-[600px]">
            <Image src={HERO} alt="Model in a marigold two-piece fleece tracksuit against a clear sky" fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/75 via-night/10 to-transparent" />
            <div className="relative p-6 pt-40 sm:p-10 sm:pt-48">
              <h1 className="max-w-[12ch] text-[2.75rem] leading-[0.92] min-[400px]:text-5xl font-extrabold font-wide tracking-tight text-white sm:text-6xl lg:text-[5.5rem]">
                Loud colour, easy fits
              </h1>
              <p className="mt-4 max-w-md text-base text-white/85">
                The new season’s sets, knits and statement bags. Order by 2 pm for next-day delivery in Lagos.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/shop?sort=newest" variant="danfo" size="lg">Shop new in</ButtonLink>
                <ButtonLink href="/shop/women" variant="light" size="lg">Shop women</ButtonLink>
              </div>
            </div>
          </div>

          <aside className="flex flex-col overflow-hidden rounded-xs bg-danfo text-night lg:col-span-4" aria-labelledby="flash-h">
            <div className="danfo-stripe h-3.5" aria-hidden />
            <div className="flex flex-1 flex-col p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id="flash-h" className="text-3xl leading-none font-extrabold font-wide">Flash deals</h2>
                {dealEnds && <Countdown endsAt={dealEnds} className="text-sm" />}
              </div>
              <p className="mt-2 text-sm">Prices drop for a limited time. When the timer hits zero, they’re gone.</p>
              {flash.length > 0 ? (
                <ul className="mt-5 flex-1 divide-y divide-night/15">
                  {flash.slice(0, 3).map((p) => (
                    <li key={p.id}>
                      <Link href={`/product/${p.slug}`} className="group flex items-center gap-4 py-3">
                        <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xs bg-white/40">
                          {p.image && <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold group-hover:underline">{p.name}</span>
                          <Price price={p.price} compareAt={p.compareAtPrice} size="sm" className="[&_.text-sale]:text-night [&_s]:text-night/60" />
                        </span>
                        <span className="rounded-xs bg-night px-2 py-1 text-xs font-bold text-danfo tabular">−{discountPercent(p.price, p.compareAtPrice)}%</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-6 flex-1 text-sm">No flash deals running right now — the next drop starts soon.</p>
              )}
              <ButtonLink href="/sale" variant="night" className="mt-4 w-full">
                See every deal
              </ButtonLink>
            </div>
          </aside>
        </div>
      </section>

      {/* Departments */}
      <section className="container-x mt-14" aria-labelledby="dept-h">
        <h2 id="dept-h" className="sr-only">Shop by department</h2>
        <ul className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-4 lg:px-0">
          {categories.map((c) => (
            <li key={c.slug} className="w-[38%] shrink-0 snap-start sm:w-[24%] lg:w-auto">
              <Link href={`/shop/${c.slug}`} className="group block">
                <span className="relative block aspect-[3/4] overflow-hidden rounded-xs bg-mist">
                  {c.image && (
                    <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 16vw, 38vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  )}
                </span>
                <span className="mt-2.5 flex items-baseline justify-between">
                  <span className="font-bold font-semiwide">{c.name}</span>
                  <span className="text-xs text-ink-soft tabular">{c.productCount}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Services Section */}
      <section className="container-x mt-20" aria-labelledby="services-h">
        <div className="rounded-xs bg-gradient-to-br from-adire to-adire/80 p-8 text-white lg:p-12">
          <div className="mx-auto max-w-4xl text-center">
            <h2 id="services-h" className="text-4xl font-extrabold font-wide">Beyond Fashion</h2>
            <p className="mt-4 text-lg text-white/90">
              FOLSY handles more than clothing. From electronics to vehicle imports, we source and supply across multiple industries.
            </p>
            <div className="mt-8 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: 'Electronics & Electricals', desc: 'Latest tech and electrical equipment' },
                { title: 'General Merchandise', desc: 'Wide range of consumer goods' },
                { title: 'Import & Export', desc: 'Global sourcing and logistics' },
                { title: 'Vehicle Importation', desc: 'Cars and vehicles from verified dealers' },
                { title: 'Contracts & Supplies', desc: 'Government and corporate procurement' },
                { title: 'Custom Solutions', desc: 'Tailored sourcing for any need' },
              ].map((service) => (
                <div key={service.title} className="rounded-xs bg-white/10 p-4 backdrop-blur-sm">
                  <h3 className="font-bold">{service.title}</h3>
                  <p className="mt-1 text-sm text-white/80">{service.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/services" variant="light" size="lg">
                View All Services
              </ButtonLink>
              <ButtonLink href="/services/request" variant="outline" size="lg" className="border-white bg-white/10 text-white hover:bg-white/20">
                Request a Quote
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* New in */}
      <section className="container-x mt-20" aria-labelledby="new-h">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="new-h" className="text-3xl font-extrabold font-wide">Just landed</h2>
          <Link href="/shop?sort=newest" className="link text-sm font-semibold">View all new in</Link>
        </div>
        <ProductGrid products={newIn} />
      </section>

      {/* Edits */}
      <section className="container-x mt-20 grid gap-3 md:grid-cols-2 md:gap-4" aria-label="Edits">
        {[
          {
            href: '/shop?q=wedding%20guest',
            title: 'The wedding guest edit',
            body: 'Gowns, sharp suits and the shoes to dance in.',
            img: 'https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&w=1200&h=1400&q=80',
            alt: 'Woman in a ruby high-slit evening gown',
          },
          {
            href: '/shop?q=workwear',
            title: 'Workwear that breathes',
            body: 'Light tailoring and crisp shirts built for 32°C commutes.',
            img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1200&h=1400&q=80',
            alt: 'Man in a navy tailored suit walking outside an office',
          },
        ].map((e) => (
          <Link key={e.href} href={e.href} className="group relative block aspect-[4/5] overflow-hidden rounded-xs bg-mist sm:aspect-[5/4] md:aspect-[4/5] lg:aspect-[5/4]">
            <Image src={e.img} alt={e.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <h2 className="text-3xl leading-tight font-extrabold font-wide text-white">{e.title}</h2>
              <p className="mt-2 text-white/85">{e.body}</p>
              <span className="mt-4 inline-block border-b-2 border-danfo pb-0.5 text-sm font-semibold text-white">Shop the edit</span>
            </div>
          </Link>
        ))}
      </section>

      {/* Best sellers */}
      <section className="container-x mt-20" aria-labelledby="best-h">
        <h2 id="best-h" className="mb-6 text-3xl font-extrabold font-wide">Most bought this month</h2>
        <ProductRail products={best} label="Best sellers" />
      </section>

      {sale.length > 0 && (
        <section className="container-x mt-20" aria-labelledby="sale-h">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="sale-h" className="text-3xl font-extrabold font-wide">On sale now</h2>
            <Link href="/sale" className="link text-sm font-semibold">Shop the sale</Link>
          </div>
          <ProductRail products={sale} label="On sale" />
        </section>
      )}

      {/* Service promises */}
      <section className="container-x mt-20" aria-label="Why shop with us">
        <ul className="grid gap-px overflow-hidden rounded-xs bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Wallet, title: 'Secure payment', body: 'Pay by card, bank transfer or USSD. Payment required before delivery.' },
            { icon: Truck, title: 'Next-day in Lagos', body: 'Order by 2 pm. Everywhere else in Nigeria in 2–5 working days.' },
            { icon: RotateCcw, title: '14-day returns', body: 'Changed your mind? Book a free pickup from your account.' },
            { icon: ShieldCheck, title: 'Secure checkout', body: 'Card, bank transfer and USSD payments, processed by Flutterwave.' },
          ].map(({ icon: Icon, title, body }) => (
            <li key={title} className="bg-paper p-6">
              <Icon className="size-6 text-adire" strokeWidth={1.75} aria-hidden />
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-ink-soft">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <RecentlyViewed />
    </>
  );
}
