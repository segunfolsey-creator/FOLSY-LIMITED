'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { cn, formatNaira } from '@/lib/format';

export type Facets = {
  sizes: string[];
  colors: { name: string; hex: string; count: number }[];
  brands: { name: string; count: number }[];
  price: { min: number; max: number };
};

const SORT_OPTIONS = [
  ['featured', 'Recommended'],
  ['newest', 'Newest'],
  ['best-selling', 'Best selling'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['rating', 'Top rated'],
] as const;

const PRICE_BANDS = [
  [0, 15000],
  [15000, 30000],
  [30000, 60000],
  [60000, 0],
] as const;

function useParamsState() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const list = (key: string) => (params.get(key) ?? '').split(',').filter(Boolean);
  const update = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    next.delete('page');
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const toggle = (key: string, value: string) =>
    update((p) => {
      const cur = (p.get(key) ?? '').split(',').filter(Boolean);
      const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
      if (next.length) p.set(key, next.join(','));
      else p.delete(key);
    });
  const set = (key: string, value: string | null) => update((p) => (value ? p.set(key, value) : p.delete(key)));
  return { params, list, toggle, set, update, pending };
}

function FilterGroups({ facets, hideBrand }: { facets: Facets; hideBrand?: boolean }) {
  const { params, list, toggle, set, update } = useParamsState();
  const sizes = list('size');
  const colors = list('color');
  const brands = list('brand');
  const min = Number(params.get('min') ?? 0);
  const max = Number(params.get('max') ?? 0);

  const group = 'border-b border-line py-5';
  const title = 'mb-3 text-sm font-semibold';

  return (
    <div>
      <div className={cn(group, 'pt-0')}>
        <div className="space-y-3">
          <Toggle label="On sale" checked={params.get('sale') === '1'} onChange={(v) => set('sale', v ? '1' : null)} />
          <Toggle label="In stock only" checked={params.get('instock') === '1'} onChange={(v) => set('instock', v ? '1' : null)} />
        </div>
      </div>

      {facets.sizes.length > 1 && (
        <fieldset className={group}>
          <legend className={title}>Size</legend>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={sizes.includes(s)}
                onClick={() => toggle('size', s)}
                className={cn('h-9 min-w-11 rounded-sm border px-2.5 text-sm', sizes.includes(s) ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink')}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className={group}>
        <legend className={title}>Price</legend>
        <div className="space-y-2">
          {PRICE_BANDS.map(([lo, hi]) => {
            const active = min === lo && max === hi;
            const label = hi === 0 ? `${formatNaira(lo)} and above` : lo === 0 ? `Under ${formatNaira(hi)}` : `${formatNaira(lo)} – ${formatNaira(hi)}`;
            return (
              <label key={label} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="radio"
                  name="price-band"
                  checked={active}
                  onChange={() =>
                    update((p) => {
                      if (lo) p.set('min', String(lo));
                      else p.delete('min');
                      if (hi) p.set('max', String(hi));
                      else p.delete('max');
                    })
                  }
                  className="size-4 accent-[var(--color-adire)]"
                />
                {label}
              </label>
            );
          })}
          {(min > 0 || max > 0) && (
            <button className="link text-xs" onClick={() => update((p) => (p.delete('min'), p.delete('max')))}>
              Any price
            </button>
          )}
        </div>
      </fieldset>

      {facets.colors.length > 1 && (
        <fieldset className={group}>
          <legend className={title}>Colour</legend>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {facets.colors.slice(0, 16).map((c) => (
              <label key={c.name} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" className="peer sr-only" checked={colors.includes(c.name)} onChange={() => toggle('color', c.name)} />
                <span className="size-5 shrink-0 rounded-full ring-1 ring-ink/15 ring-offset-2 ring-offset-paper peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-adire" style={{ backgroundColor: c.hex }} />
                <span className="truncate">{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {!hideBrand && facets.brands.length > 1 && (
        <fieldset className={group}>
          <legend className={title}>Brand</legend>
          <div className="space-y-2">
            {facets.brands.map((b) => (
              <label key={b.name} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input type="checkbox" checked={brands.includes(b.name)} onChange={() => toggle('brand', b.name)} className="size-4 rounded-xs accent-[var(--color-adire)]" />
                <span className="flex-1">{b.name}</span>
                <span className="text-xs text-ink-faint tabular">{b.count}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
      {label}
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-6 w-10 rounded-full bg-mist-deep transition peer-checked:bg-adire peer-focus-visible:ring-2 peer-focus-visible:ring-adire/40 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4" />
    </label>
  );
}

export function FilterSidebar({ facets, hideBrand }: { facets: Facets; hideBrand?: boolean }) {
  return (
    <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">
      <div className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pr-2">
        <FilterGroups facets={facets} hideBrand={hideBrand} />
      </div>
    </aside>
  );
}

export function ListingToolbar({ total, facets, hideBrand }: { total: number; facets: Facets; hideBrand?: boolean }) {
  const { params, set, update, list, pending } = useParamsState();
  const [open, setOpen] = useState(false);
  const view = params.get('view') === 'list' ? 'list' : 'grid';

  const chips: { label: string; clear: () => void }[] = [
    ...list('size').map((s) => ({ label: `Size ${s}`, clear: () => update((p) => setList(p, 'size', list('size').filter((x) => x !== s))) })),
    ...list('color').map((c) => ({ label: c, clear: () => update((p) => setList(p, 'color', list('color').filter((x) => x !== c))) })),
    ...list('brand').map((b) => ({ label: b, clear: () => update((p) => setList(p, 'brand', list('brand').filter((x) => x !== b))) })),
    ...(params.get('sale') === '1' ? [{ label: 'On sale', clear: () => set('sale', null) }] : []),
    ...(params.get('instock') === '1' ? [{ label: 'In stock', clear: () => set('instock', null) }] : []),
    ...(params.get('min') || params.get('max')
      ? [{ label: priceLabel(params.get('min'), params.get('max')), clear: () => update((p) => (p.delete('min'), p.delete('max'))) }]
      : []),
  ];

  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-4" /> Filter{chips.length ? ` (${chips.length})` : ''}
        </Button>
        <p className={cn('text-sm text-ink-soft transition-opacity', pending && 'opacity-50')} aria-live="polite">
          {total} {total === 1 ? 'item' : 'items'}
        </p>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="sort" className="sr-only">Sort by</label>
          <select
            id="sort"
            value={params.get('sort') ?? 'featured'}
            onChange={(e) => set('sort', e.target.value === 'featured' ? null : e.target.value)}
            className="h-9 rounded-sm border border-line bg-paper px-2.5 text-sm outline-none focus:border-adire"
          >
            {SORT_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <div className="hidden overflow-hidden rounded-sm border border-line sm:flex" role="group" aria-label="Layout">
            <button aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => set('view', null)} className={cn('grid size-9 place-items-center', view === 'grid' ? 'bg-ink text-paper' : 'hover:bg-mist')}>
              <LayoutGrid className="size-4" />
            </button>
            <button aria-pressed={view === 'list'} aria-label="List view" onClick={() => set('view', 'list')} className={cn('grid size-9 place-items-center', view === 'list' ? 'bg-ink text-paper' : 'hover:bg-mist')}>
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <li key={c.label}>
              <button onClick={c.clear} className="flex items-center gap-1.5 rounded-full bg-mist py-1.5 pr-2.5 pl-3.5 text-sm hover:bg-mist-deep" aria-label={`Remove filter ${c.label}`}>
                {c.label} <X className="size-3.5" />
              </button>
            </li>
          ))}
          <li>
            <button
              className="link ml-1 text-sm"
              onClick={() => update((p) => ['size', 'color', 'brand', 'sale', 'instock', 'min', 'max'].forEach((k) => p.delete(k)))}
            >
              Clear all
            </button>
          </li>
        </ul>
      )}

      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Filter"
        side="left"
        footer={
          <Button className="w-full" size="lg" onClick={() => setOpen(false)}>
            Show {total} {total === 1 ? 'item' : 'items'}
          </Button>
        }
      >
        <div className="px-5 pt-5">
          <FilterGroups facets={facets} hideBrand={hideBrand} />
        </div>
      </Sheet>
    </div>
  );
}

function setList(p: URLSearchParams, key: string, values: string[]) {
  if (values.length) p.set(key, values.join(','));
  else p.delete(key);
}

function priceLabel(min: string | null, max: string | null) {
  const lo = Number(min ?? 0);
  const hi = Number(max ?? 0);
  if (lo && hi) return `${formatNaira(lo)} – ${formatNaira(hi)}`;
  if (lo) return `From ${formatNaira(lo)}`;
  return `Under ${formatNaira(hi)}`;
}
