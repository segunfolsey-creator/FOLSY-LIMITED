'use client';

import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useShop } from '@/components/shop-provider';
import { EmptyState, Price, Stars, Swatch } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/button';
import type { ProductCardData } from '@/server/catalog';

export function CompareView({ items }: { items: (ProductCardData & { sizes: string[] })[] }) {
  const { compare, toggleCompare } = useShop();
  const shown = items.filter((i) => compare.length === 0 || compare.includes(i.id));
  if (shown.length === 0)
    return (
      <div className="container-x">
        <EmptyState title="Nothing to compare" body="Use “Compare” on any product page to line up to four items side by side.">
          <ButtonLink href="/shop">Browse products</ButtonLink>
        </EmptyState>
      </div>
    );
  const rows: [string, (p: (typeof shown)[number]) => React.ReactNode][] = [
    ['Price', (p) => <Price price={p.price} compareAt={p.compareAtPrice} />],
    ['Brand', (p) => p.brand],
    ['Rating', (p) => (p.ratingCount ? <Stars value={p.ratingAvg} count={p.ratingCount} /> : '—')],
    ['Colours', (p) => <div className="flex gap-1">{p.colors.map((c) => <Swatch key={c.name} hex={c.hex} label={c.name} />)}</div>],
    ['Sizes in stock', (p) => (p.sizes.length ? p.sizes.join(', ') : 'Sold out')],
  ];
  return (
    <div className="container-x pt-8">
      <h1 className="text-4xl font-extrabold font-wide">Compare</h1>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[640px] table-fixed text-left text-sm">
          <thead>
            <tr>
              <th className="w-36" scope="col"><span className="sr-only">Attribute</span></th>
              {shown.map((p) => (
                <th key={p.id} scope="col" className="px-3 pb-4 align-top font-normal">
                  <div className="relative">
                    <Link href={`/product/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-xs bg-mist">
                      {p.image && <Image src={p.image} alt="" fill sizes="25vw" className="object-cover" />}
                    </Link>
                    <button onClick={() => toggleCompare(p.id)} className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-paper/90" aria-label={`Remove ${p.name}`}>
                      <X className="size-4" />
                    </button>
                  </div>
                  <Link href={`/product/${p.slug}`} className="mt-3 block font-semibold hover:underline">{p.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, render]) => (
              <tr key={label} className="border-t border-line">
                <th scope="row" className="py-4 pr-3 font-semibold">{label}</th>
                {shown.map((p) => <td key={p.id} className="px-3 py-4 align-top">{render(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
