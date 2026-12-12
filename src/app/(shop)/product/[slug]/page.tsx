import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Gallery } from '@/components/product/gallery';
import { ProductRail } from '@/components/product/product-rail';
import { PurchasePanel } from '@/components/product/purchase-panel';
import { RecentlyViewed } from '@/components/product/recently-viewed';
import { Reviews } from '@/components/product/reviews';
import { Price, Stars } from '@/components/ui/bits';
import { siteConfig } from '@/lib/config';
import { getSession } from '@/lib/session';
import { getProductBySlug, getProductReviews, getRelatedProducts } from '@/server/catalog';

export async function generateMetadata(props: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: 'Product not found' };
  const image = p.images[0]?.url;
  return {
    title: `${p.name} by ${p.brand}`,
    description: p.description.slice(0, 160),
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: p.description.slice(0, 160), images: image ? [{ url: image, width: 1200, height: 1500 }] : [] },
  };
}

export default async function ProductPage(props: PageProps<'/product/[slug]'>) {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [related, reviewData, session] = await Promise.all([
    getRelatedProducts(p.id, p.categoryId),
    getProductReviews(p.id),
    getSession(),
  ]);
  const inStock = p.variants.some((v) => v.stock > 0);
  const onSale = Boolean(p.compareAtPrice);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: p.images.map((i) => i.url),
    brand: { '@type': 'Brand', name: p.brand },
    sku: p.variants[0]?.sku,
    offers: {
      '@type': 'Offer',
      url: `${siteConfig.url}/product/${p.slug}`,
      priceCurrency: 'NGN',
      price: p.price,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      ...(p.saleEndsAt && onSale ? { priceValidUntil: p.saleEndsAt.toISOString().slice(0, 10) } : {}),
    },
    ...(p.ratingCount > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.ratingAvg.toFixed(1), reviewCount: p.ratingCount } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="container-x">
        <nav aria-label="Breadcrumb" className="py-4 text-xs text-ink-soft">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="hover:text-ink">Home</Link></li>
            <ChevronRight className="size-3" aria-hidden />
            <li><Link href={`/shop/${p.category.slug}`} className="hover:text-ink">{p.category.name}</Link></li>
            <ChevronRight className="size-3" aria-hidden />
            <li aria-current="page" className="truncate text-ink">{p.name}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
          <Gallery images={p.images} name={p.name} />

          <div className="lg:sticky lg:top-32 lg:self-start">
            <Link href={`/shop?brand=${encodeURIComponent(p.brand)}`} className="text-sm text-ink-soft hover:text-ink hover:underline">
              {p.brand}
            </Link>
            <h1 className="mt-1 text-2xl leading-tight font-bold font-semiwide text-balance sm:text-3xl">{p.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Price price={p.price} compareAt={p.compareAtPrice} size="lg" />
              {p.ratingCount > 0 && (
                <a href="#reviews" className="flex items-center gap-1.5 hover:underline">
                  <Stars value={p.ratingAvg} />
                  <span className="text-sm text-ink-soft">{p.ratingCount} reviews</span>
                </a>
              )}
            </div>
            {p.soldCount > 50 && <p className="mt-2 text-sm text-ink-soft">{p.soldCount.toLocaleString('en-NG')} sold so far</p>}

            <div className="mt-7">
              <PurchasePanel
                product={{
                  id: p.id,
                  name: p.name,
                  slug: p.slug,
                  price: p.price,
                  categorySlug: p.category.slug,
                  saleEndsAt: p.saleEndsAt?.toISOString() ?? null,
                  onSale,
                }}
                variants={p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, colorHex: v.colorHex, stock: v.stock }))}
              />
            </div>

            <div className="mt-8 divide-y divide-line border-y border-line">
              <details className="group py-4" open>
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                  Description <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
                </summary>
                <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">{p.description}</p>
              </details>
              {p.details.length > 0 && (
                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                    Fabric & care <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
                  </summary>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                    {p.details.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                </details>
              )}
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                  Delivery & returns <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
                </summary>
                <div className="mt-3 space-y-2 text-sm text-ink-soft">
                  <p>Standard delivery takes 1–2 working days in Lagos and 3–5 working days elsewhere. It’s free on orders over ₦50,000.</p>
                  <p>Return unworn items within 14 days. Book a free pickup from your account. Refunds go back to your original payment method within 5 working days of us receiving the item.</p>
                </div>
              </details>
            </div>
          </div>
        </div>

        <div className="mt-20">
          <Reviews
            productId={p.id}
            slug={p.slug}
            avg={p.ratingAvg}
            count={p.ratingCount}
            reviews={reviewData.reviews}
            distribution={reviewData.distribution}
            fit={reviewData.fit}
            signedIn={Boolean(session)}
          />
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="related-h">
            <h2 id="related-h" className="mb-6 text-2xl font-bold font-semiwide">More in {p.category.name}</h2>
            <ProductRail products={related} label={`More in ${p.category.name}`} />
          </section>
        )}
      </div>
      <RecentlyViewed excludeId={p.id} />
    </>
  );
}
