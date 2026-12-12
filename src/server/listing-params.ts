import type { ListingQuery, SortKey } from './catalog';

export type RawSearchParams = Record<string, string | string[] | undefined>;

const SORTS: SortKey[] = ['featured', 'newest', 'price-asc', 'price-desc', 'rating', 'best-selling'];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const many = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? v.split(',') : []).map((s) => s.trim()).filter(Boolean).slice(0, 20);
const int = (v: string | undefined) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
};

/** Parses URL search params into a validated listing query. */
export function parseListingParams(sp: RawSearchParams): ListingQuery & { view: 'grid' | 'list' } {
  const sort = one(sp.sort) as SortKey | undefined;
  return {
    q: one(sp.q)?.trim().slice(0, 80) || undefined,
    sort: sort && SORTS.includes(sort) ? sort : undefined,
    sizes: many(sp.size),
    colors: many(sp.color),
    brands: many(sp.brand),
    minPrice: int(one(sp.min)),
    maxPrice: int(one(sp.max)),
    onSale: one(sp.sale) === '1' || undefined,
    inStock: one(sp.instock) === '1' || undefined,
    view: one(sp.view) === 'list' ? 'list' : 'grid',
  };
}
