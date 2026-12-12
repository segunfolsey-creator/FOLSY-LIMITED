'use server';

import { z } from 'zod';
import { getProductCardsByIds, listProducts, type ListingQuery } from '@/server/catalog';

export async function fetchProductCards(ids: string[]) {
  const parsed = z.array(z.string().max(64)).max(24).safeParse(ids);
  if (!parsed.success) return [];
  return getProductCardsByIds(parsed.data);
}


export async function fetchListingPage(query: ListingQuery, page: number) {
  const safePage = Math.max(1, Math.min(50, Math.floor(page)));
  const { items, pageCount } = await listProducts({ ...query, page: safePage, pageSize: 24 });
  return { items, hasMore: safePage < pageCount };
}
