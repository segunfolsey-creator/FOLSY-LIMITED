'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { cn } from '@/lib/format';
import type { ProductImage } from '@/db/schema';

export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const list = images.length ? images : [{ url: '', alt: name }];

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="lg:grid lg:grid-cols-[72px_1fr] lg:gap-4">
      {/* Thumbnails (desktop) */}
      <div className="hidden flex-col gap-3 lg:flex" role="tablist" aria-label="Product images">
        {list.map((img, i) => (
          <button
            key={img.url + i}
            role="tab"
            aria-selected={i === index}
            aria-label={`Show image ${i + 1}`}
            onClick={() => setIndex(i)}
            className={cn('relative aspect-[4/5] overflow-hidden rounded-xs bg-mist ring-offset-2 transition', i === index ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100')}
          >
            {img.url && <Image src={img.url} alt="" fill sizes="72px" className="object-cover" />}
          </button>
        ))}
      </div>

      {/* Main image with hover zoom (desktop) */}
      <div
        className="relative hidden aspect-[4/5] cursor-zoom-in overflow-hidden rounded-xs bg-mist lg:block"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        {list[index]?.url && (
          <Image
            src={list[index].url}
            alt={list[index].alt || name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-200 ease-out"
            style={zoom ? { transform: 'scale(2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        )}
      </div>

      {/* Swipeable track (mobile) */}
      <div className="relative -mx-4 sm:-mx-6 lg:hidden">
        <div ref={trackRef} onScroll={onScroll} className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto">
          {list.map((img, i) => (
            <div key={img.url + i} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-mist">
              {img.url && <Image src={img.url} alt={img.alt || name} fill priority={i === 0} sizes="100vw" className="object-cover" />}
            </div>
          ))}
        </div>
        {list.length > 1 && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden>
            {list.map((_, i) => (
              <span key={i} className={cn('h-1.5 rounded-full bg-white transition-all', i === index ? 'w-5' : 'w-1.5 opacity-60')} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
