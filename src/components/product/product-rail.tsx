'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductCardData } from '@/server/catalog';
import { ProductCard } from './product-card';

export function ProductRail({ products, label }: { products: ProductCardData[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 sm:-mx-6 sm:gap-5 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {products.map((p) => (
          <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-4*1.25rem)/5)]">
            <ProductCard product={p} sizes="(min-width: 1024px) 18vw, 44vw" />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute -top-14 right-0 hidden gap-2 lg:flex">
        <button onClick={() => scroll(-1)} className="pointer-events-auto grid size-10 place-items-center rounded-full border border-line hover:border-ink" aria-label="Scroll back">
          <ChevronLeft className="size-4.5" />
        </button>
        <button onClick={() => scroll(1)} className="pointer-events-auto grid size-10 place-items-center rounded-full border border-line hover:border-ink" aria-label="Scroll forward">
          <ChevronRight className="size-4.5" />
        </button>
      </div>
    </div>
  );
}
