'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { fetchListingPage } from '@/app/actions/catalog';
import { ProductCard, ProductCardSkeleton } from '@/components/product/product-card';
import { Price, Stars, Swatch } from '@/components/ui/bits';
import { Button } from '@/components/ui/button';
import type { ListingQuery, ProductCardData } from '@/server/catalog';

/** Product results with infinite scroll. Remounts (via key) whenever the query changes. */
export function ListingResults({
  initial,
  query,
  hasMore: initialHasMore,
  view,
}: {
  initial: ProductCardData[];
  query: ListingQuery;
  hasMore: boolean;
  view: 'grid' | 'list';
}) {
  const [items, setItems] = useState(initial);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  async function loadMore() {
    if (loading || !hasMore) return;
    setLoading(true);
    const res = await fetchListingPage(query, page + 1);
    setItems((cur) => [...cur, ...res.items.filter((r) => !cur.some((c) => c.id === r.id))]);
    setPage((p) => p + 1);
    setHasMore(res.hasMore);
    setLoading(false);
  }

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMore(), { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, page, loading]);

  return (
    <>
      {view === 'list' ? (
        <ul className="divide-y divide-line border-y border-line">
          {items.map((p) => (
            <ListRow key={p.id} p={p} />
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
          {items.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 3} sizes="(min-width: 1024px) 24vw, (min-width: 768px) 30vw, 48vw" />
          ))}
          {loading && Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={`s${i}`} />)}
        </div>
      )}
      <div ref={sentinel} className="mt-10 flex justify-center">
        {hasMore ? (
          <Button variant="subtle" onClick={loadMore} loading={loading}>
            Load more
          </Button>
        ) : items.length > 12 ? (
          <p className="text-sm text-ink-soft">You’ve seen all {items.length} items.</p>
        ) : null}
      </div>
    </>
  );
}

function ListRow({ p }: { p: ProductCardData }) {
  return (
    <li className="flex gap-5 py-5">
      <Link href={`/product/${p.slug}`} className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-xs bg-mist sm:w-36">
        {p.image && <Image src={p.image} alt={p.name} fill sizes="144px" className="object-cover" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-xs text-ink-soft">{p.brand}</p>
        <Link href={`/product/${p.slug}`} className="text-lg font-semibold hover:underline">{p.name}</Link>
        <Price price={p.price} compareAt={p.compareAtPrice} />
        {p.ratingCount > 0 && <Stars value={p.ratingAvg} count={p.ratingCount} />}
        <div className="flex gap-1">{p.colors.map((c) => <Swatch key={c.name} hex={c.hex} label={c.name} />)}</div>
        {!p.inStock && <p className="text-sm font-medium text-sale">Sold out</p>}
      </div>
    </li>
  );
}
