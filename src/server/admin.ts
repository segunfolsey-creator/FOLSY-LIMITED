import 'server-only';
import { and, desc, eq, gte, lte, ne, sql } from 'drizzle-orm';
import { db } from '@/db';
import { order, product, productVariant, review, user } from '@/db/schema';

const DAY = 86_400_000;

export async function getDashboard(days = 30) {
  const since = new Date(Date.now() - days * DAY);
  const prevSince = new Date(Date.now() - 2 * days * DAY);
  const counted = and(ne(order.status, 'cancelled'), ne(order.status, 'pending_payment'));

  const [[cur], [prev], daily, recent, lowStock, [pending], [customers], topProducts] = await Promise.all([
    db
      .select({ revenue: sql<number>`COALESCE(SUM(${order.total}), 0)::int`, orders: sql<number>`COUNT(*)::int` })
      .from(order)
      .where(and(counted, gte(order.createdAt, since))),
    db
      .select({ revenue: sql<number>`COALESCE(SUM(${order.total}), 0)::int`, orders: sql<number>`COUNT(*)::int` })
      .from(order)
      .where(and(counted, gte(order.createdAt, prevSince), lte(order.createdAt, since))),
    db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${order.createdAt}), 'YYYY-MM-DD')`,
        revenue: sql<number>`COALESCE(SUM(${order.total}), 0)::int`,
        orders: sql<number>`COUNT(*)::int`,
      })
      .from(order)
      .where(and(counted, gte(order.createdAt, since)))
      .groupBy(sql`date_trunc('day', ${order.createdAt})`),
    db.query.order.findMany({ orderBy: [desc(order.createdAt)], limit: 6 }),
    db
      .select({ id: productVariant.id, productId: product.id, name: product.name, size: productVariant.size, color: productVariant.color, stock: productVariant.stock })
      .from(productVariant)
      .innerJoin(product, eq(product.id, productVariant.productId))
      .where(and(eq(product.status, 'active'), lte(productVariant.stock, 2)))
      .orderBy(productVariant.stock)
      .limit(8),
    db.select({ n: sql<number>`COUNT(*)::int` }).from(review).where(eq(review.status, 'pending')),
    db.select({ n: sql<number>`COUNT(*)::int` }).from(user).where(gte(user.createdAt, since)),
    db
      .select({ id: product.id, name: product.name, sold: product.soldCount, price: product.price })
      .from(product)
      .orderBy(desc(product.soldCount))
      .limit(5),
  ]);

  // Fill missing days so the chart has an even axis.
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * DAY);
    const key = d.toISOString().slice(0, 10);
    return { day: key, revenue: byDay.get(key)?.revenue ?? 0, orders: byDay.get(key)?.orders ?? 0 };
  });

  const change = (a: number, b: number) => (b === 0 ? null : Math.round(((a - b) / b) * 100));
  return {
    revenue: cur.revenue,
    orders: cur.orders,
    aov: cur.orders ? Math.round(cur.revenue / cur.orders) : 0,
    revenueChange: change(cur.revenue, prev.revenue),
    ordersChange: change(cur.orders, prev.orders),
    newCustomers: customers.n,
    pendingReviews: pending.n,
    series,
    recent,
    lowStock,
    topProducts,
  };
}
