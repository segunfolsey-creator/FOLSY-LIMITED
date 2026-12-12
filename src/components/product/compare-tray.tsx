'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useShop } from '@/components/shop-provider';

export function CompareTray() {
  const { compare, clearCompare } = useShop();
  const pathname = usePathname();
  if (compare.length === 0 || pathname === '/compare') return null;
  return (
    <div className="fixed bottom-4 left-4 z-30 flex items-center gap-1 rounded-sm bg-ink p-1 text-paper shadow-pop animate-fade-in">
      <Link href={`/compare?ids=${compare.join(',')}`} className="rounded-xs px-3 py-2 text-sm font-semibold hover:bg-paper/10">
        Compare {compare.length} {compare.length === 1 ? 'item' : 'items'}
      </Link>
      <button onClick={clearCompare} className="grid size-9 place-items-center rounded-xs hover:bg-paper/10" aria-label="Clear comparison">
        <X className="size-4" />
      </button>
    </div>
  );
}
