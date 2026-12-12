'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useShop } from '@/components/shop-provider';
import { Price, Stars, Swatch } from '@/components/ui/bits';
import { cn, discountPercent } from '@/lib/format';
import type { ProductCardData } from '@/server/catalog';


export function ProductCard({
  product: p,
  priority = false,
  sizes = '(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw',
}: {
  product: ProductCardData;
  priority?: boolean;
  sizes?: string;
}) {
  const { wishlist, toggleWishlist } = useShop();
  const saved = wishlist.has(p.id);
  const off = discountPercent(p.price, p.compareAtPrice);
  // The server already drops expired sale prices, so a remaining end time means a live flash deal.
  const flash = off > 0 && Boolean(p.saleEndsAt);
  const isNew = p.isNew;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xs bg-mist">
        <Link href={`/product/${p.slug}`} className="absolute inset-0" aria-label={p.name}>
          {p.image && (
            <Image
              src={p.image}
              alt=""
              fill
              sizes={sizes}
              priority={priority}
              className={cn('object-cover transition-opacity duration-500', p.hoverImage && 'md:group-hover:opacity-0', !p.inStock && 'opacity-60')}
            />
          )}
          {p.hoverImage && (
            <Image
              src={p.hoverImage}
              alt=""
              fill
              sizes={sizes}
              className="hidden object-cover opacity-0 transition-opacity duration-500 md:block md:group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
          {flash ? (
            <span className="rounded-xs bg-danfo px-1.5 py-0.5 text-2xs font-bold text-night">Flash −{off}%</span>
          ) : off > 0 ? (
            <span className="rounded-xs bg-sale px-1.5 py-0.5 text-2xs font-bold text-white">−{off}%</span>
          ) : null}
          {isNew && <span className="rounded-xs bg-paper px-1.5 py-0.5 text-2xs font-bold text-ink">New in</span>}
          {!p.inStock && <span className="rounded-xs bg-ink px-1.5 py-0.5 text-2xs font-bold text-paper">Sold out</span>}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(p.id, p.name)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          className="absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-paper/85 text-ink backdrop-blur transition hover:bg-paper"
        >
          <Heart className={cn('size-4.5', saved && 'animate-pop fill-sale text-sale')} strokeWidth={1.75} />
        </button>
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <p className="text-xs text-ink-soft">{p.brand}</p>
        <h3 className="line-clamp-2 text-sm leading-snug font-medium">
          <Link href={`/product/${p.slug}`} className="hover:underline hover:underline-offset-4">
            {p.name}
          </Link>
        </h3>
        <Price price={p.price} compareAt={p.compareAtPrice} size="sm" />
        <div className="mt-0.5 flex items-center justify-between gap-2">
          {p.ratingCount > 0 ? <Stars value={p.ratingAvg} count={p.ratingCount} /> : <span />}
          {p.colors.length > 1 && (
            <div className="flex gap-1" aria-label={`${p.colors.length} colours`}>
              {p.colors.slice(0, 4).map((c) => (
                <Swatch key={c.name} hex={c.hex} label={c.name} />
              ))}
            </div>
          )}
        </div>
        {p.inStock && p.lowStock && <p className="text-xs font-medium text-sale">Only a few left</p>}
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductCardData[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <div className="skeleton aspect-[4/5]" />
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton h-4 w-1/4" />
    </div>
  );
}
