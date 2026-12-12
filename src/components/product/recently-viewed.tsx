'use client';

import { useEffect, useState } from 'react';
import { fetchProductCards } from '@/app/actions/catalog';
import { useShop } from '@/components/shop-provider';
import type { ProductCardData } from '@/server/catalog';
import { ProductRail } from './product-rail';

export function RecentlyViewed({ excludeId, title = 'Recently viewed' }: { excludeId?: string; title?: string }) {
  const { recentlyViewed } = useShop();
  const [result, setResult] = useState<{ key: string; items: ProductCardData[] }>({ key: '', items: [] });
  const ids = recentlyViewed.filter((id) => id !== excludeId).slice(0, 10);
  const key = ids.join(',');

  useEffect(() => {
    if (!key) return;
    let alive = true;
    fetchProductCards(key.split(',')).then((items) => alive && setResult({ key, items }));
    return () => {
      alive = false;
    };
  }, [key]);

  // Only show cards that match the current list, never a stale one.
  const items = key && result.key === key ? result.items : [];
  if (items.length === 0) return null;
  return (
    <section className="container-x mt-20" aria-labelledby="recent-h">
      <h2 id="recent-h" className="mb-6 text-2xl font-bold font-semiwide">{title}</h2>
      <ProductRail products={items} label={title} />
    </section>
  );
}
