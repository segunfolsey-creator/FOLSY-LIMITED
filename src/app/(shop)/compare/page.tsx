import type { Metadata } from 'next';
import { asc, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { productVariant } from '@/db/schema';
import { getProductCardsByIds, compareSizes } from '@/server/catalog';
import { CompareView } from './compare-view';

export const metadata: Metadata = { title: 'Compare', robots: { index: false } };

export default async function ComparePage(props: PageProps<'/compare'>) {
  const sp = await props.searchParams;
  const ids = (typeof sp.ids === 'string' ? sp.ids.split(',') : []).filter(Boolean).slice(0, 4);
  const cards = await getProductCardsByIds(ids);
  const variants = ids.length
    ? await db.select({ productId: productVariant.productId, size: productVariant.size, stock: productVariant.stock }).from(productVariant).where(inArray(productVariant.productId, ids)).orderBy(asc(productVariant.sortOrder))
    : [];
  const sizesFor = (id: string) => [...new Set(variants.filter((v) => v.productId === id && v.stock > 0).map((v) => v.size))].sort(compareSizes);
  return <CompareView items={cards.map((c) => ({ ...c, sizes: sizesFor(c.id) }))} />;
}
