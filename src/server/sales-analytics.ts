import { db } from '@/db';
import { order, orderItem, product, category } from '@/db/schema';
import { and, eq, gte, lte, sql, desc } from 'drizzle-orm';

export type DateRange = {
  from: Date;
  to: Date;
};

export type SalesMetrics = {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  conversionRate: number;
  previousRevenue: number;
  previousOrders: number;
  previousAverageOrderValue: number;
  previousConversionRate: number;
};

export type RevenueTrend = {
  date: string;
  revenue: number;
  orders: number;
};

export type CategorySales = {
  categoryId: string;
  categoryName: string;
  revenue: number;
  orderCount: number;
  productCount: number;
};

export type TopProduct = {
  productId: string;
  productName: string;
  productSlug: string;
  revenue: number;
  unitsSold: number;
  orderCount: number;
};

export type StateSales = {
  state: string;
  revenue: number;
  orderCount: number;
};

export type LargeOrder = {
  id: string;
  number: string;
  total: number;
  email: string;
  createdAt: Date;
  itemCount: number;
};

/**
 * Get key sales metrics for a date range and comparison period
 */
export async function getSalesMetrics(
  range: DateRange,
  previousRange: DateRange
): Promise<SalesMetrics> {
  // Current period metrics
  const [currentMetrics] = await db
    .select({
      totalRevenue: sql<number>`COALESCE(SUM(${order.total}), 0)`,
      totalOrders: sql<number>`COUNT(*)`,
    })
    .from(order)
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, range.from),
        lte(order.createdAt, range.to)
      )
    );

  // Previous period metrics
  const [previousMetrics] = await db
    .select({
      totalRevenue: sql<number>`COALESCE(SUM(${order.total}), 0)`,
      totalOrders: sql<number>`COUNT(*)`,
    })
    .from(order)
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, previousRange.from),
        lte(order.createdAt, previousRange.to)
      )
    );

  // For conversion rate, we'd need total visitors - for now using a placeholder
  // In production, this would come from analytics_event table
  const conversionRate = 0;
  const previousConversionRate = 0;

  return {
    totalRevenue: Number(currentMetrics.totalRevenue),
    totalOrders: Number(currentMetrics.totalOrders),
    averageOrderValue:
      Number(currentMetrics.totalOrders) > 0
        ? Number(currentMetrics.totalRevenue) / Number(currentMetrics.totalOrders)
        : 0,
    conversionRate,
    previousRevenue: Number(previousMetrics.totalRevenue),
    previousOrders: Number(previousMetrics.totalOrders),
    previousAverageOrderValue:
      Number(previousMetrics.totalOrders) > 0
        ? Number(previousMetrics.totalRevenue) / Number(previousMetrics.totalOrders)
        : 0,
    previousConversionRate,
  };
}

/**
 * Get revenue trend data grouped by day
 */
export async function getRevenueTrend(range: DateRange): Promise<RevenueTrend[]> {
  const trends = await db
    .select({
      date: sql<string>`DATE(${order.createdAt})`,
      revenue: sql<number>`COALESCE(SUM(${order.total}), 0)`,
      orders: sql<number>`COUNT(*)`,
    })
    .from(order)
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, range.from),
        lte(order.createdAt, range.to)
      )
    )
    .groupBy(sql`DATE(${order.createdAt})`)
    .orderBy(sql`DATE(${order.createdAt})`);

  return trends.map((t) => ({
    date: t.date,
    revenue: Number(t.revenue),
    orders: Number(t.orders),
  }));
}

/**
 * Get sales breakdown by category - dynamically fetches all categories
 */
export async function getSalesByCategory(range: DateRange): Promise<CategorySales[]> {
  const categorySales = await db
    .select({
      categoryId: category.id,
      categoryName: category.name,
      revenue: sql<number>`COALESCE(SUM(${orderItem.unitPrice} * ${orderItem.quantity}), 0)`,
      orderCount: sql<number>`COUNT(DISTINCT ${order.id})`,
      productCount: sql<number>`COUNT(DISTINCT ${product.id})`,
    })
    .from(order)
    .innerJoin(orderItem, eq(orderItem.orderId, order.id))
    .innerJoin(product, eq(product.id, orderItem.productId))
    .innerJoin(category, eq(category.id, product.categoryId))
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, range.from),
        lte(order.createdAt, range.to)
      )
    )
    .groupBy(category.id, category.name)
    .orderBy(desc(sql`COALESCE(SUM(${orderItem.unitPrice} * ${orderItem.quantity}), 0)`));

  return categorySales.map((c) => ({
    categoryId: c.categoryId,
    categoryName: c.categoryName,
    revenue: Number(c.revenue),
    orderCount: Number(c.orderCount),
    productCount: Number(c.productCount),
  }));
}

/**
 * Get top 10 products by revenue
 */
export async function getTopProducts(range: DateRange, limit = 10): Promise<TopProduct[]> {
  const topProducts = await db
    .select({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      revenue: sql<number>`COALESCE(SUM(${orderItem.unitPrice} * ${orderItem.quantity}), 0)`,
      unitsSold: sql<number>`COALESCE(SUM(${orderItem.quantity}), 0)`,
      orderCount: sql<number>`COUNT(DISTINCT ${order.id})`,
    })
    .from(order)
    .innerJoin(orderItem, eq(orderItem.orderId, order.id))
    .innerJoin(product, eq(product.id, orderItem.productId))
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, range.from),
        lte(order.createdAt, range.to)
      )
    )
    .groupBy(product.id, product.name, product.slug)
    .orderBy(desc(sql`COALESCE(SUM(${orderItem.unitPrice} * ${orderItem.quantity}), 0)`))
    .limit(limit);

  return topProducts.map((p) => ({
    productId: p.productId,
    productName: p.productName,
    productSlug: p.productSlug,
    revenue: Number(p.revenue),
    unitsSold: Number(p.unitsSold),
    orderCount: Number(p.orderCount),
  }));
}

/**
 * Get sales breakdown by state
 */
export async function getSalesByState(range: DateRange): Promise<StateSales[]> {
  const stateSales = await db
    .select({
      state: sql<string>`${order.shippingAddress}->>'state'`,
      revenue: sql<number>`COALESCE(SUM(${order.total}), 0)`,
      orderCount: sql<number>`COUNT(*)`,
    })
    .from(order)
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, range.from),
        lte(order.createdAt, range.to)
      )
    )
    .groupBy(sql`${order.shippingAddress}->>'state'`)
    .orderBy(desc(sql`COALESCE(SUM(${order.total}), 0)`));

  return stateSales.map((s) => ({
    state: s.state || 'Unknown',
    revenue: Number(s.revenue),
    orderCount: Number(s.orderCount),
  }));
}

/**
 * Get recent large orders (over ₦50,000)
 */
export async function getLargeOrders(range: DateRange, limit = 10): Promise<LargeOrder[]> {
  const largeOrders = await db
    .select({
      id: order.id,
      number: order.number,
      total: order.total,
      email: order.email,
      createdAt: order.createdAt,
      itemCount: sql<number>`COUNT(${orderItem.id})`,
    })
    .from(order)
    .leftJoin(orderItem, eq(orderItem.orderId, order.id))
    .where(
      and(
        eq(order.paymentStatus, 'paid'),
        gte(order.createdAt, range.from),
        lte(order.createdAt, range.to),
        gte(order.total, 50000)
      )
    )
    .groupBy(order.id, order.number, order.total, order.email, order.createdAt)
    .orderBy(desc(order.createdAt))
    .limit(limit);

  return largeOrders.map((o) => ({
    id: o.id,
    number: o.number,
    total: o.total,
    email: o.email,
    createdAt: o.createdAt,
    itemCount: Number(o.itemCount),
  }));
}

/**
 * Calculate date ranges for period comparison
 */
export function getDateRanges(period: string, customFrom?: string, customTo?: string) {
  const now = new Date();
  let from: Date;
  let to: Date;
  let previousFrom: Date;
  let previousTo: Date;

  switch (period) {
    case 'today':
      from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      previousFrom = new Date(from);
      previousFrom.setDate(previousFrom.getDate() - 1);
      previousTo = new Date(to);
      previousTo.setDate(previousTo.getDate() - 1);
      break;

    case 'week':
      const dayOfWeek = now.getDay();
      from = new Date(now);
      from.setDate(now.getDate() - dayOfWeek);
      from.setHours(0, 0, 0, 0);
      to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      previousFrom = new Date(from);
      previousFrom.setDate(previousFrom.getDate() - 7);
      previousTo = new Date(to);
      previousTo.setDate(previousTo.getDate() - 7);
      break;

    case 'month':
      from = new Date(now.getFullYear(), now.getMonth(), 1);
      to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      previousFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      previousTo = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      break;

    case 'year':
      from = new Date(now.getFullYear(), 0, 1);
      to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      previousFrom = new Date(now.getFullYear() - 1, 0, 1);
      previousTo = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
      break;

    case 'custom':
      if (!customFrom || !customTo) {
        // Default to this month if custom dates not provided
        from = new Date(now.getFullYear(), now.getMonth(), 1);
        to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      } else {
        from = new Date(customFrom);
        to = new Date(customTo);
        to.setHours(23, 59, 59, 999);
      }
      // Calculate previous period of same length
      const duration = to.getTime() - from.getTime();
      previousTo = new Date(from.getTime() - 1);
      previousFrom = new Date(previousTo.getTime() - duration);
      break;

    default:
      // Default to this month
      from = new Date(now.getFullYear(), now.getMonth(), 1);
      to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      previousFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      previousTo = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  }

  return {
    current: { from, to },
    previous: { from: previousFrom, to: previousTo },
  };
}
