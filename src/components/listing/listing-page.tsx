import Link from 'next/link';
import { FilterSidebar, ListingToolbar } from '@/components/listing/filters';
import { ListingResults } from '@/components/listing/results';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/button';
import { getFacets, listProducts, type ListingQuery } from '@/server/catalog';
import { parseListingParams, type RawSearchParams } from '@/server/listing-params';

/** Shared listing layout for /shop, /shop/[category] and /sale. */
export async function ListingPage({
  title,
  intro,
  base,
  searchParams,
  crumbs,
}: {
  title: string;
  intro?: string;
  base: ListingQuery;
  searchParams: RawSearchParams;
  crumbs?: { href: string; label: string }[];
}) {
  const { view, ...parsed } = parseListingParams(searchParams);
  const query: ListingQuery = { ...parsed, ...base, onSale: base.onSale || parsed.onSale };
  const [result, facets] = await Promise.all([listProducts({ ...query, page: 1, pageSize: 24 }), getFacets(query)]);
  const key = JSON.stringify({ ...query, view });

  return (
    <div className="container-x pt-6">
      {crumbs && (
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-ink-soft">
          {crumbs.map((c) => (
            <span key={c.href}>
              <Link href={c.href} className="hover:text-ink">{c.label}</Link>
              <span className="mx-1.5">/</span>
            </span>
          ))}
          <span className="text-ink">{title}</span>
        </nav>
      )}
      <header className="mb-8 max-w-3xl">
        <h1 className="text-4xl leading-none font-extrabold font-wide tracking-tight sm:text-5xl">{title}</h1>
        {intro && <p className="mt-3 text-ink-soft">{intro}</p>}
      </header>

      <div className="flex gap-10">
        <FilterSidebar facets={facets} />
        <div className="min-w-0 flex-1">
          <ListingToolbar total={result.total} facets={facets} />
          {result.total === 0 ? (
            <EmptyState
              title={query.q ? `Nothing matches “${query.q}”` : 'No items match these filters'}
              body={query.q ? 'Check the spelling or try a broader word, like “dress”, “shirt” or “bag”.' : 'Remove a filter or two to see more items.'}
            >
              <ButtonLink href={query.q ? '/shop' : '?'} variant="outline">
                {query.q ? 'Browse everything' : 'Clear filters'}
              </ButtonLink>
              <ButtonLink href="/shop?sort=newest">Shop new in</ButtonLink>
            </EmptyState>
          ) : (
            <ListingResults key={key} initial={result.items} query={query} hasMore={result.pageCount > 1} view={view} />
          )}
        </div>
      </div>
    </div>
  );
}
