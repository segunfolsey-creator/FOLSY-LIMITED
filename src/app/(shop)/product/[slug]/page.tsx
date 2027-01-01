import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Gallery } from '@/components/product/gallery';
import { PurchasePanel } from '@/components/product/purchase-panel';
import { ProductRail } from '@/components/product/product-rail';
import { RecentlyViewed } from '@/components/product/recently-viewed';
import { Reviews } from '@/components/product/reviews';
import { Stars } from '@/components/ui/bits';
import { siteConfig } from '@/lib/config';
import { formatNaira } from '@/lib/format';
import { getSession } from '@/lib/session';
import {
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
} from '@/server/catalog';
import { captureEvent } from '@/lib/posthog';

export async function generateMetadata(
  props: PageProps<'/product/[slug]'>,
): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: 'Product not found' };
  return {
    title: `${p.name} | FOLSY`,
    description: p.description.slice(0, 155) || `Shop ${p.name} — ${p.category?.name ?? 'fashion'} at FOLSY. Fast delivery across Nigeria.`,
    openGraph: {
      images: p.images[0] ? [{ url: p.images[0].url, alt: p.images[0].alt }] : [],
    },
    alternates: { canonical: `/product/${p.slug}` },
  };
}

export default async function ProductPage(props: PageProps<'/product/[slug]'>) {
  const { slug } = await props.params;
  const [p, session] = await Promise.all([getProductBySlug(slug), getSession()]);
  if (!p) notFound();

  // Fire-and-forget analytics
  void fetch(`${siteConfig.url}/api/analytics/event`, {
    method: 'POST',
    body: JSON.stringify({ eventType: 'product_view', path: '/product/' + slug, productId: p.id }),
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  }).catch(() => {});

  // PostHog product_viewed event
  void captureEvent(session?.user.id ?? 'anonymous', 'product_viewed', {
    product_name: p.name,
    slug,
    price: p.price,
  }).catch(() => {});

  const [{ reviews, distribution, fit }, related] = await Promise.all([
    getProductReviews(p.id),
    getRelatedProducts(p.id, p.categoryId),
  ]);

  const onSale = Boolean(p.compareAtPrice && p.compareAtPrice > p.price);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: p.images[0] ? [p.images[0].url] : [],
    brand: { '@type': 'Brand', name: 'Simon' },
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: 'NGN',
      availability: 'https://schema.org/InStock',
      url: `${siteConfig.url}/product/${p.slug}`,
    },
  };
  if (p.ratingCount > 0) {
    jsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: p.ratingAvg,
      reviewCount: p.ratingCount,
    };
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-x pt-8 pb-24">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span aria-hidden>/</span>
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        <span aria-hidden>/</span>
        <Link href={`/shop/${p.category.slug}`} className="hover:text-ink capitalize">
          {p.category.name}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-ink" aria-current="page">{p.name}</span>
      </nav>

      {/* Main grid */}
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Gallery images={p.images} name={p.name} />

        <div className="space-y-5">
          {p.brand && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold uppercase tracking-widest text-ink-soft">
                Simon
              </span>
              {p.condition === 'uk_used' && (
                <span className="rounded-full bg-danfo/25 px-2.5 py-1 text-xs font-semibold text-night">
                  UK Used
                </span>
              )}
            </div>
          )}
          <h1 className="text-3xl font-extrabold font-wide leading-tight">{p.name}</h1>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-2xl font-bold font-semiwide tabular">{formatNaira(p.price)}</div>
            {p.ratingCount > 0 && (
              <a href="#reviews" className="flex items-center gap-1.5">
                <Stars value={p.ratingAvg} count={p.ratingCount} />
              </a>
            )}
          </div>

          <PurchasePanel
            product={{
              id: p.id,
              name: p.name,
              slug: p.slug,
              price: p.price,
              categorySlug: p.category.slug,
              saleEndsAt: p.saleEndsAt ? p.saleEndsAt.toISOString() : null,
              onSale,
            }}
            variants={p.variants.map((v) => ({
              id: v.id,
              size: v.size,
              color: v.color,
              colorHex: v.colorHex,
              stock: v.stock,
            }))}
          />

          {p.description && (
            <div className="border-t border-line pt-6">
              <h2 className="mb-2 font-semibold">About this item</h2>
              <p className="max-w-prose leading-relaxed text-ink-soft">{p.description}</p>
            </div>
          )}

          {p.details.length > 0 && (
            <div className="border-t border-line pt-6">
              <h2 className="mb-2 font-semibold">Fabric &amp; care</h2>
              <ul className="space-y-1 text-sm text-ink-soft">
                {p.details.map((d, i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden>—</span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-20">
        <Reviews
          productId={p.id}
          slug={p.slug}
          avg={p.ratingAvg}
          count={p.ratingCount}
          reviews={reviews}
          distribution={distribution}
          fit={fit}
          signedIn={Boolean(session)}
        />
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-bold font-semiwide">You may also like</h2>
          <ProductRail products={related} label="Related products" />
        </section>
      )}

      {/* Recently viewed */}
      <RecentlyViewed excludeId={p.id} />
    </div>
    </>
  );
}
