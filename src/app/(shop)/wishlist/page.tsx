import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductGrid } from '@/components/product/product-card';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/button';
import { getSession } from '@/lib/session';
import { getWishlistIds } from '@/server/cart';
import { getProductCardsByIds } from '@/server/catalog';

export const metadata: Metadata = { title: 'Wishlist', robots: { index: false } };

export default async function WishlistPage() {
  const [ids, session] = await Promise.all([getWishlistIds(), getSession()]);
  const items = await getProductCardsByIds([...ids].reverse());
  return (
    <div className="container-x pt-8">
      <h1 className="text-4xl font-extrabold font-wide">Wishlist</h1>
      {!session && items.length > 0 && (
        <p className="mt-3 text-sm text-ink-soft">
          <Link href="/login?next=/wishlist" className="link font-semibold text-ink">Sign in</Link> to keep your wishlist on every device.
        </p>
      )}
      {items.length === 0 ? (
        <EmptyState title="Nothing saved yet" body="Tap the heart on any item to keep it here. We’ll show you when saved items go on sale.">
          <ButtonLink href="/shop">Start browsing</ButtonLink>
        </EmptyState>
      ) : (
        <div className="mt-8">
          <p className="mb-6 text-sm text-ink-soft">{items.length} saved {items.length === 1 ? 'item' : 'items'}</p>
          <ProductGrid products={items} />
        </div>
      )}
    </div>
  );
}
