'use client';

import * as Dialog from '@radix-ui/react-dialog';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import { formatNaira } from '@/lib/format';
import { useStoredList, writeStoredList } from '@/lib/use-stored-list';

type Suggestions = {
  products: { slug: string; name: string; brand: string; price: number; image: string | null }[];
  categories: { slug: string; name: string }[];
  brands: string[];
};

const RECENT_KEY = 'fl_recent_searches';
const TRENDING = ['Dresses', 'Sneakers', 'Leather jacket', 'Sunglasses', 'Wedding guest', 'Kids'];

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [result, setResult] = useState<{ term: string; data: Suggestions } | null>(null);
  const [active, setActive] = useState(-1);
  const recent = useStoredList(RECENT_KEY);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const term = q.trim();
  const data = term.length >= 2 && result?.term === term ? result.data : null;
  const loading = term.length >= 2 && result?.term !== term;

  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        setResult({ term, data: await res.json() });
        setActive(-1);
      } catch {
        /* aborted or offline: keep the previous result */
      }
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  const options = useMemo(() => {
    if (!data) return [] as { href: string; key: string }[];
    return [
      ...data.products.map((p) => ({ href: `/product/${p.slug}`, key: `p-${p.slug}` })),
      ...data.categories.map((c) => ({ href: `/shop/${c.slug}`, key: `c-${c.slug}` })),
      ...data.brands.map((b) => ({ href: `/shop?brand=${encodeURIComponent(b)}`, key: `b-${b}` })),
    ];
  }, [data]);

  function remember(term: string) {
    const next = [term, ...recent.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    writeStoredList(RECENT_KEY, next);
  }

  function go(href: string) {
    if (q.trim()) remember(q.trim());
    onOpenChange(false);
    setQ('');
    router.push(href);
  }

  function submit(term = q) {
    const t = term.trim();
    if (!t) return;
    remember(t);
    onOpenChange(false);
    setQ('');
    router.push(`/shop?q=${encodeURIComponent(t)}`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && options[active]) go(options[active].href);
      else submit();
    }
  }

  const optionProps = (key: string) => {
    const idx = options.findIndex((o) => o.key === key);
    return {
      id: `${listId}-${idx}`,
      role: 'option' as const,
      'aria-selected': idx === active,
      'data-active': idx === active || undefined,
    };
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-night/45 data-[state=open]:animate-fade-in" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed inset-x-0 top-0 z-50 max-h-[92vh] overflow-y-auto bg-paper shadow-pop outline-none data-[state=open]:animate-fade-in sm:top-16 sm:mx-auto sm:max-w-2xl sm:rounded-md"
        >
          <Dialog.Title className="sr-only">Search the store</Dialog.Title>
          <Dialog.Description className="sr-only">Type to see matching products, categories and brands.</Dialog.Description>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-5 shrink-0 text-ink-soft" aria-hidden />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search dresses, sneakers, brands…"
              className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-ink-faint"
              role="combobox"
              aria-expanded={options.length > 0}
              aria-controls={listId}
              aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
              aria-autocomplete="list"
              enterKeyHint="search"
            />
            {q && (
              <button onClick={() => setQ('')} className="grid size-9 place-items-center rounded-sm hover:bg-mist" aria-label="Clear search">
                <X className="size-4" />
              </button>
            )}
            <Dialog.Close className="text-sm font-medium text-ink-soft hover:text-ink sm:hidden">Cancel</Dialog.Close>
          </div>

          <div id={listId} role="listbox" aria-label="Suggestions" className="px-4 py-4 [&_[data-active]]:bg-mist">
            {!data && (
              <div className="grid gap-6 sm:grid-cols-2">
                {recent.length > 0 && (
                  <section>
                    <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                      <Clock className="size-3.5" /> Recent searches
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {recent.map((r) => (
                        <li key={r}>
                          <button onClick={() => submit(r)} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-ink">
                            {r}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                    <TrendingUp className="size-3.5" /> Popular right now
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {TRENDING.map((r) => (
                      <li key={r}>
                        <button onClick={() => submit(r)} className="rounded-full bg-mist px-3 py-1.5 text-sm hover:bg-mist-deep">
                          {r}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {data && options.length === 0 && !loading && (
              <p className="py-6 text-center text-ink-soft">
                No matches for “{q.trim()}”. Try a broader word, like “dress” or “bag”.
              </p>
            )}

            {data && data.products.length > 0 && (
              <ul className="-mx-2">
                {data.products.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(`/product/${p.slug}`);
                      }}
                      className="flex items-center gap-3 rounded-sm px-2 py-2 hover:bg-mist"
                      {...optionProps(`p-${p.slug}`)}
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-xs bg-mist">
                        {p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{p.name}</span>
                        <span className="block text-xs text-ink-soft">{p.brand}</span>
                      </span>
                      <span className="text-sm font-semibold tabular">{formatNaira(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {data && (data.categories.length > 0 || data.brands.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                {data.categories.map((c) => (
                  <button key={c.slug} onClick={() => go(`/shop/${c.slug}`)} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-ink" {...optionProps(`c-${c.slug}`)}>
                    In {c.name}
                  </button>
                ))}
                {data.brands.map((b) => (
                  <button key={b} onClick={() => go(`/shop?brand=${encodeURIComponent(b)}`)} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-ink" {...optionProps(`b-${b}`)}>
                    {b}
                  </button>
                ))}
              </div>
            )}

            {q.trim().length >= 2 && (
              <button onClick={() => submit()} className="mt-3 w-full rounded-sm bg-ink py-3 text-sm font-semibold text-paper">
                See all results for “{q.trim()}”
              </button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
