import { and, countDistinct, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { analyticsEvent, product } from '@/db/schema';
import { formatNaira } from '@/lib/format';
import { PageHeader } from '../ui';
import { AnalyticsLiveFeed } from './live-feed';

export const metadata = { title: 'Analytics' };

function startOf(unit: 'day' | 'week' | 'month') {
  const now = new Date();
  if (unit === 'day') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (unit === 'week') {
    const d = new Date(now);
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  }
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export default async function AnalyticsPage() {
  const today = startOf('day');
  const thisWeek = startOf('week');
  const thisMonth = startOf('month');

  const pageViewTypes = ['page_view', 'product_view'];

  const [pvToday, pvWeek, pvMonth] = await Promise.all([
    db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(analyticsEvent)
      .where(and(inArray(analyticsEvent.eventType, pageViewTypes), gte(analyticsEvent.createdAt, today))),
    db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(analyticsEvent)
      .where(and(inArray(analyticsEvent.eventType, pageViewTypes), gte(analyticsEvent.createdAt, thisWeek))),
    db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(analyticsEvent)
      .where(and(inArray(analyticsEvent.eventType, pageViewTypes), gte(analyticsEvent.createdAt, thisMonth))),
  ]);

  const topProducts = await db
    .select({
      productId: analyticsEvent.productId,
      productName: product.name,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(analyticsEvent)
    .leftJoin(product, eq(product.id, analyticsEvent.productId))
    .where(and(eq(analyticsEvent.eventType, 'product_view'), sql`${analyticsEvent.productId} IS NOT NULL`))
    .groupBy(analyticsEvent.productId, product.name)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(10);

  const topSearches = await db
    .select({
      query: sql<string>`${analyticsEvent.metadata}->>'query'`,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(analyticsEvent)
    .where(and(eq(analyticsEvent.eventType, 'search'), sql`${analyticsEvent.metadata}->>'query' IS NOT NULL AND ${analyticsEvent.metadata}->>'query' != ''`))
    .groupBy(sql`${analyticsEvent.metadata}->>'query'`)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(10);

  const ordersToday = await db
    .select({
      count: sql<number>`COUNT(*)::int`,
      revenue: sql<number>`COALESCE(SUM((${analyticsEvent.metadata}->>'total')::int), 0)::int`,
    })
    .from(analyticsEvent)
    .where(and(eq(analyticsEvent.eventType, 'order_placed'), gte(analyticsEvent.createdAt, today)));

  const topCountries = await db
    .select({
      country: analyticsEvent.country,
      visitors: countDistinct(analyticsEvent.sessionId),
    })
    .from(analyticsEvent)
    .where(sql`${analyticsEvent.country} IS NOT NULL`)
    .groupBy(analyticsEvent.country)
    .orderBy(desc(countDistinct(analyticsEvent.sessionId)))
    .limit(10);

  const recentEvents = await db
    .select({
      id: analyticsEvent.id,
      eventType: analyticsEvent.eventType,
      path: analyticsEvent.path,
      productId: analyticsEvent.productId,
      country: analyticsEvent.country,
      city: analyticsEvent.city,
      ip: analyticsEvent.ip,
      sessionId: analyticsEvent.sessionId,
      createdAt: analyticsEvent.createdAt,
      metadata: analyticsEvent.metadata,
    })
    .from(analyticsEvent)
    .orderBy(desc(analyticsEvent.createdAt))
    .limit(50);

  const stat = 'rounded-sm border border-line bg-paper p-4';
  const statNum = 'text-3xl font-extrabold font-wide tabular';
  const statLabel = 'mt-1 text-sm text-ink-soft';

  return (
    <div>
      <PageHeader title="Analytics" />

      {/* Page views */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold">Page views</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className={stat}>
            <p className={statNum}>{pvToday[0]?.count ?? 0}</p>
            <p className={statLabel}>Today</p>
          </div>
          <div className={stat}>
            <p className={statNum}>{pvWeek[0]?.count ?? 0}</p>
            <p className={statLabel}>This week</p>
          </div>
          <div className={stat}>
            <p className={statNum}>{pvMonth[0]?.count ?? 0}</p>
            <p className={statLabel}>This month</p>
          </div>
        </div>
      </section>

      {/* Orders today */}
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-bold">Orders today</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className={stat}>
            <p className={statNum}>{ordersToday[0]?.count ?? 0}</p>
            <p className={statLabel}>Orders placed</p>
          </div>
          <div className={stat}>
            <p className={statNum}>{formatNaira(ordersToday[0]?.revenue ?? 0)}</p>
            <p className={statLabel}>Revenue</p>
          </div>
        </div>
      </section>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Top products */}
        <section>
          <h2 className="mb-3 text-lg font-bold">Top 10 viewed products</h2>
          <div className="overflow-hidden rounded-sm border border-line bg-paper">
            <table className="w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Product</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-ink-soft">Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topProducts.map((r) => (
                  <tr key={r.productId}>
                    <td className="px-4 py-2.5">{r.productName ?? r.productId ?? '—'}</td>
                    <td className="px-4 py-2.5 text-right tabular">{r.count}</td>
                  </tr>
                ))}
                {topProducts.length === 0 && (
                  <tr><td colSpan={2} className="px-4 py-6 text-center text-ink-soft">No data yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Top searches */}
        <section>
          <h2 className="mb-3 text-lg font-bold">Top 10 search queries</h2>
          <div className="overflow-hidden rounded-sm border border-line bg-paper">
            <table className="w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Query</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-ink-soft">Searches</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topSearches.map((r, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2.5">{r.query}</td>
                    <td className="px-4 py-2.5 text-right tabular">{r.count}</td>
                  </tr>
                ))}
                {topSearches.length === 0 && (
                  <tr><td colSpan={2} className="px-4 py-6 text-center text-ink-soft">No data yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Visitors by country */}
        <section>
          <h2 className="mb-3 text-lg font-bold">Visitors by country</h2>
          <div className="overflow-hidden rounded-sm border border-line bg-paper">
            <table className="w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Country</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-ink-soft">Unique visitors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topCountries.map((r) => (
                  <tr key={r.country}>
                    <td className="px-4 py-2.5">{r.country ?? '—'}</td>
                    <td className="px-4 py-2.5 text-right tabular">{r.visitors}</td>
                  </tr>
                ))}
                {topCountries.length === 0 && (
                  <tr><td colSpan={2} className="px-4 py-6 text-center text-ink-soft">No data yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Live feed */}
      <section>
        <AnalyticsLiveFeed events={recentEvents.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() }))} />
      </section>
    </div>
  );
}
