import 'server-only';
import { and, asc, desc, eq, gt, gte, inArray, isNotNull, lte, ne, sql, type SQL } from 'drizzle-orm';
import { cache } from 'react';
import { db } from '@/db';
import { category, product, productVariant, review, user } from '@/db/schema';

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  compareAtPrice: number | null;
  saleEndsAt: Date | null;
  image: string | null;
  hoverImage: string | null;
  ratingAvg: number;
  ratingCount: number;
  inStock: boolean;
  lowStock: boolean;
  colors: { name: string; hex: string }[];
  createdAt: Date;
  /** Added in the last 12 days. */
  isNew: boolean;
  categorySlug: string;
  condition: 'new' | 'uk_used';
};

const live = and(eq(product.status, 'active'));
const onSaleNow = sql`(${product.compareAtPrice} IS NOT NULL AND ${product.compareAtPrice} > ${product.price} AND (${product.saleEndsAt} IS NULL OR ${product.saleEndsAt} > now()))`;

/** Escape SQL LIKE wildcards in user input */
function escapeLikeWildcards(input: string): string {
  return input.replace(/[%_\\]/g, '\\$&');
}

const cardFields = {
  id: product.id,
  slug: product.slug,
  name: product.name,
  brand: product.brand,
  price: product.price,
  compareAtPrice: sql<number | null>`CASE WHEN ${product.saleEndsAt} IS NOT NULL AND ${product.saleEndsAt} <= now() THEN NULL ELSE ${product.compareAtPrice} END`,
  saleEndsAt: product.saleEndsAt,
  image: sql<string | null>`${product.images}->0->>'url'`,
  hoverImage: sql<string | null>`${product.images}->1->>'url'`,
  ratingAvg: product.ratingAvg,
  ratingCount: product.ratingCount,
  inStock: sql<boolean>`EXISTS (SELECT 1 FROM ${productVariant} v WHERE v.product_id = ${product.id} AND v.stock > 0)`,
  lowStock: sql<boolean>`(SELECT COALESCE(SUM(v.stock), 0) FROM ${productVariant} v WHERE v.product_id = ${product.id}) BETWEEN 1 AND 6`,
  colors: sql<{ name: string; hex: string }[]>`(SELECT COALESCE(json_agg(DISTINCT jsonb_build_object('name', v.color, 'hex', v.color_hex)), '[]'::json) FROM ${productVariant} v WHERE v.product_id = ${product.id})`,
  createdAt: product.createdAt,
  isNew: sql<boolean>`(${product.createdAt} > now() - interval '12 days')`,
  categorySlug: category.slug,
  condition: product.condition,
};

function cards() {
  return db.select(cardFields).from(product).innerJoin(category, eq(category.id, product.categoryId));
}

/* ─────────────────────────── Categories ─────────────────────────── */

export const getCategories = cache(async () => {
  return db
    .select({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      image: category.image,
      // Qualified explicitly: Drizzle omits the table name in single-table selects.
      productCount: sql<number>`(SELECT COUNT(*)::int FROM ${product} p WHERE p.category_id = "category"."id" AND p.status = 'active')`,
    })
    .from(category)
    .orderBy(asc(category.sortOrder));
});

/* ──────────────────────────── Listing ──────────────────────────── */

export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'best-selling';

export type ListingQuery = {
  category?: string;
  q?: string;
  sizes?: string[];
  colors?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  onSale?: boolean;
  inStock?: boolean;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
};

function searchCondition(q: string) {
  const safeTerm = escapeLikeWildcards(q);
  return sql`(
    to_tsvector('english', ${product.name} || ' ' || ${product.brand} || ' ' || ${product.description}) @@ websearch_to_tsquery('english', ${q})
    OR word_similarity(${q}, ${product.name}) > 0.45
    OR ${product.name} ILIKE ${'%' + safeTerm + '%'}
    OR ${product.brand} ILIKE ${'%' + safeTerm + '%'}
    OR ${q} = ANY(${product.tags})
  )`;
}

/** Conditions shared by the listing and its facets (facets ignore their own filter). */
function baseConditions(query: ListingQuery, skip?: 'sizes' | 'colors' | 'brands' | 'price') {
  const conds: SQL[] = [live!];
  if (query.category) conds.push(eq(category.slug, query.category));
  if (query.q) conds.push(searchCondition(query.q));
  if (query.onSale) conds.push(onSaleNow);
  if (query.inStock)
    conds.push(sql`EXISTS (SELECT 1 FROM ${productVariant} v WHERE v.product_id = ${product.id} AND v.stock > 0)`);
  if (skip !== 'price') {
    if (query.minPrice) conds.push(gte(product.price, query.minPrice));
    if (query.maxPrice) conds.push(lte(product.price, query.maxPrice));
  }
  if (skip !== 'brands' && query.brands?.length) conds.push(inArray(product.brand, query.brands));
  if (skip !== 'sizes' && query.sizes?.length)
    conds.push(
      sql`EXISTS (SELECT 1 FROM ${productVariant} v WHERE v.product_id = ${product.id} AND v.size IN (${sql.join(
        query.sizes.map((s) => sql`${s}`),
        sql`, `,
      )}))`,
    );
  if (skip !== 'colors' && query.colors?.length)
    conds.push(
      sql`EXISTS (SELECT 1 FROM ${productVariant} v WHERE v.product_id = ${product.id} AND v.color IN (${sql.join(
        query.colors.map((c) => sql`${c}`),
        sql`, `,
      )}))`,
    );
  return and(...conds);
}

function orderFor(query: ListingQuery) {
  switch (query.sort) {
    case 'newest':
      return [desc(product.createdAt)];
    case 'price-asc':
      return [asc(product.price)];
    case 'price-desc':
      return [desc(product.price)];
    case 'rating':
      return [desc(product.ratingAvg), desc(product.ratingCount)];
    case 'best-selling':
      return [desc(product.soldCount)];
    default:
      if (query.q)
        return [
          desc(
            sql`ts_rank(to_tsvector('english', ${product.name} || ' ' || ${product.brand} || ' ' || ${product.description}), websearch_to_tsquery('english', ${query.q})) + word_similarity(${query.q}, ${product.name})`,
          ),
        ];
      return [desc(product.featured), desc(product.soldCount)];
  }
}

export async function listProducts(query: ListingQuery) {
  const pageSize = query.pageSize ?? 24;
  const page = Math.max(1, query.page ?? 1);
  const where = baseConditions(query);

  const [items, [{ total }]] = await Promise.all([
    cards()
      .where(where)
      .orderBy(...orderFor(query), asc(product.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ total: sql<number>`COUNT(*)::int` })
      .from(product)
      .innerJoin(category, eq(category.id, product.categoryId))
      .where(where),
  ]);

  return { items, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getFacets(query: ListingQuery) {
  const [sizes, colors, brands, [range]] = await Promise.all([
    db
      .selectDistinct({ size: productVariant.size, sortOrder: productVariant.sortOrder })
      .from(productVariant)
      .innerJoin(product, eq(product.id, productVariant.productId))
      .innerJoin(category, eq(category.id, product.categoryId))
      .where(baseConditions(query, 'sizes')),
    db
      .select({ name: productVariant.color, hex: sql<string>`MIN(${productVariant.colorHex})`, count: sql<number>`COUNT(DISTINCT ${product.id})::int` })
      .from(productVariant)
      .innerJoin(product, eq(product.id, productVariant.productId))
      .innerJoin(category, eq(category.id, product.categoryId))
      .where(baseConditions(query, 'colors'))
      .groupBy(productVariant.color)
      .orderBy(desc(sql`COUNT(DISTINCT ${product.id})`)),
    db
      .select({ name: product.brand, count: sql<number>`COUNT(*)::int` })
      .from(product)
      .innerJoin(category, eq(category.id, product.categoryId))
      .where(baseConditions(query, 'brands'))
      .groupBy(product.brand)
      .orderBy(asc(product.brand)),
    db
      .select({ min: sql<number>`COALESCE(MIN(${product.price}), 0)::int`, max: sql<number>`COALESCE(MAX(${product.price}), 0)::int` })
      .from(product)
      .innerJoin(category, eq(category.id, product.categoryId))
      .where(baseConditions(query, 'price')),
  ]);

  const sortedSizes = [...new Set(sizes.map((s) => s.size))].sort(compareSizes);

  return { sizes: sortedSizes, colors, brands, price: range };
}

const SIZE_ORDER = ['0–3M', '3–6M', '6–12M', '12–18M', '2–3Y', '4–5Y', '6–7Y', '8–9Y', 'XS', 'S', 'S/M', 'M', 'L', 'L/XL', 'XL', 'XXL'];

/** Clothing sizes in wearing order, then numeric sizes ascending, "One size" last. */
export function compareSizes(a: string, b: string) {
  const rank = (s: string) => {
    const i = SIZE_ORDER.indexOf(s);
    if (i >= 0) return i;
    const n = parseFloat(s);
    return Number.isFinite(n) ? 100 + n : 1000;
  };
  return rank(a) - rank(b) || a.localeCompare(b);
}

/* ─────────────────────────── Merchandising ─────────────────────────── */

export const getFlashDeals = cache(async (limit = 8) => {
  return cards()
    .where(and(live, isNotNull(product.saleEndsAt), gt(product.saleEndsAt, sql`now()`), onSaleNow))
    .orderBy(asc(product.saleEndsAt))
    .limit(limit);
});

export const getSaleItems = cache(async (limit = 8) => {
  return cards().where(and(live, onSaleNow)).orderBy(desc(product.soldCount)).limit(limit);
});

export const getNewArrivals = cache(async (limit = 8) => {
  return cards().where(live).orderBy(desc(product.createdAt)).limit(limit);
});

export const getBestSellers = cache(async (limit = 8) => {
  return cards().where(live).orderBy(desc(product.soldCount)).limit(limit);
});

export async function getProductCardsByIds(ids: string[]) {
  if (!ids.length) return [];
  const rows = await cards().where(and(live, inArray(product.id, ids)));
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ids.map((id) => byId.get(id)).filter((r): r is ProductCardData => Boolean(r));
}

/* ─────────────────────────── Product page ─────────────────────────── */

export const getProductBySlug = cache(async (slug: string) => {
  const p = await db.query.product.findFirst({
    where: and(eq(product.slug, slug), ne(product.status, 'archived')),
    with: {
      category: true,
      variants: { orderBy: [asc(productVariant.sortOrder)] },
    },
  });
  if (!p) return null;
  const saleActive = p.compareAtPrice && p.compareAtPrice > p.price && (!p.saleEndsAt || p.saleEndsAt > new Date());
  return { ...p, compareAtPrice: saleActive ? p.compareAtPrice : null };
});

export async function getRelatedProducts(productId: string, categoryId: string, limit = 8) {
  return cards()
    .where(and(live, eq(product.categoryId, categoryId), ne(product.id, productId)))
    .orderBy(desc(product.soldCount))
    .limit(limit);
}

export async function getProductReviews(productId: string) {
  const rows = await db
    .select({
      id: review.id,
      rating: review.rating,
      title: review.title,
      body: review.body,
      fit: review.fit,
      verifiedPurchase: review.verifiedPurchase,
      createdAt: review.createdAt,
      author: user.name,
    })
    .from(review)
    .innerJoin(user, eq(user.id, review.userId))
    .where(and(eq(review.productId, productId), eq(review.status, 'approved')))
    .orderBy(desc(review.createdAt));

  const distribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: rows.filter((r) => r.rating === stars).length,
  }));
  const fit = rows.reduce<Record<string, number>>((acc, r) => {
    if (r.fit) acc[r.fit] = (acc[r.fit] ?? 0) + 1;
    return acc;
  }, {});
  return { reviews: rows, distribution, fit };
}

/* ─────────────────────────── Search suggestions ─────────────────────────── */

export async function searchSuggestions(q: string) {
  const term = q.trim().slice(0, 60);
  if (term.length < 2) return { products: [], categories: [], brands: [] };
  const safeTerm = escapeLikeWildcards(term);
  const [products, cats, brands] = await Promise.all([
    db
      .select({
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        price: product.price,
        image: sql<string | null>`${product.images}->0->>'url'`,
      })
      .from(product)
      .where(and(live, searchCondition(term)))
      .orderBy(desc(sql`word_similarity(${term}, ${product.name})`), desc(product.soldCount))
      .limit(6),
    db
      .select({ slug: category.slug, name: category.name })
      .from(category)
      .where(sql`${category.name} ILIKE ${'%' + safeTerm + '%'}`)
      .limit(3),
    db
      .selectDistinct({ name: product.brand })
      .from(product)
      .where(and(live, sql`(${product.brand} ILIKE ${'%' + safeTerm + '%'} OR word_similarity(${term}, ${product.brand}) > 0.5)`))
      .limit(3),
  ]);
  return { products, categories: cats, brands: brands.map((b) => b.name) };
}

/** Popular searches shown when the search box is empty. */
export const trendingSearches = ['Dresses', 'Sneakers', 'Leather jacket', 'Sunglasses', 'Wedding guest', 'Kids'];
