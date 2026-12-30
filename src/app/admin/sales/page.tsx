import { Suspense } from 'react';
import { Download, TrendingUp, TrendingDown, ShoppingCart, DollarSign, Package } from 'lucide-react';
import { formatNaira, formatDateTime } from '@/lib/format';
import {
  getSalesMetrics,
  getRevenueTrend,
  getSalesByCategory,
  getTopProducts,
  getSalesByState,
  getLargeOrders,
  getDateRanges,
} from '@/server/sales-analytics';
import { PeriodSelector } from './period-selector';
import { RevenueChart } from './revenue-chart';
import Link from 'next/link';

// Cache for 5 minutes
export const revalidate = 300;

type SearchParams = {
  period?: string;
  from?: string;
  to?: string;
};

function PercentChange({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) {
    return current > 0 ? (
      <span className="flex items-center gap-1 text-sm font-medium text-green-600">
        <TrendingUp className="size-4" />
        New
      </span>
    ) : null;
  }

  const change = ((current - previous) / previous) * 100;
  const isPositive = change >= 0;

  return (
    <span
      className={`flex items-center gap-1 text-sm font-medium ${
        isPositive ? 'text-green-600' : 'text-red-600'
      }`}
    >
      {isPositive ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
      {Math.abs(change).toFixed(1)}%
    </span>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
  current,
  previous,
}: {
  title: string;
  value: string;
  icon: any;
  current: number;
  previous: number;
}) {
  return (
    <div className="rounded-sm border border-gray-200 bg-white p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-sm bg-navy-50 p-2 sm:p-3">
            <Icon className="size-5 text-navy-600 sm:size-6" />
          </div>
          <div>
            <p className="text-xs text-gray-600 sm:text-sm">{title}</p>
            <p className="text-xl font-bold text-gray-900 sm:text-2xl">{value}</p>
          </div>
        </div>
        <PercentChange current={current} previous={previous} />
      </div>
    </div>
  );
}

async function SalesContent({ searchParams }: { searchParams: SearchParams }) {
  const period = searchParams.period || 'month';
  const { current, previous } = getDateRanges(period, searchParams.from, searchParams.to);

  // Fetch all data in parallel
  const [metrics, revenueTrend, categorySales, topProducts, stateSales, largeOrders] =
    await Promise.all([
      getSalesMetrics(current, previous),
      getRevenueTrend(current),
      getSalesByCategory(current),
      getTopProducts(current),
      getSalesByState(current),
      getLargeOrders(current),
    ]);

  // Generate CSV export data
  const csvData = {
    metrics,
    revenueTrend,
    categorySales,
    topProducts,
    stateSales,
    largeOrders,
    period,
    dateRange: {
      from: current.from.toISOString(),
      to: current.to.toISOString(),
    },
  };

  const csvJson = encodeURIComponent(JSON.stringify(csvData));

  return (
    <>
      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Total Revenue"
          value={formatNaira(metrics.totalRevenue)}
          icon={DollarSign}
          current={metrics.totalRevenue}
          previous={metrics.previousRevenue}
        />
        <MetricCard
          title="Total Orders"
          value={metrics.totalOrders.toString()}
          icon={ShoppingCart}
          current={metrics.totalOrders}
          previous={metrics.previousOrders}
        />
        <MetricCard
          title="Average Order Value"
          value={formatNaira(metrics.averageOrderValue)}
          icon={Package}
          current={metrics.averageOrderValue}
          previous={metrics.previousAverageOrderValue}
        />
      </div>

      {/* Revenue Trend Chart */}
      <div className="rounded-sm border border-gray-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-gray-900 sm:text-lg">Revenue Trend</h2>
          <a
            href={`/admin/sales/export?data=${csvJson}`}
            download={`sales-${period}-${current.from.toISOString().split('T')[0]}.csv`}
            className="flex items-center justify-center gap-2 rounded-sm bg-navy-600 px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
          >
            <Download className="size-4" />
            Export CSV
          </a>
        </div>
        {revenueTrend.length > 0 ? (
          <RevenueChart data={revenueTrend} />
        ) : (
          <div className="flex h-80 items-center justify-center text-gray-500">
            No data available for this period
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales by Category */}
        <div className="rounded-sm border border-gray-200 bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-base font-semibold text-gray-900 sm:text-lg">Sales by Category</h2>
          <div className="space-y-3">
            {categorySales.length > 0 ? (
              categorySales.map((cat) => (
                <div
                  key={cat.categoryId}
                  className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">{cat.categoryName}</p>
                    <p className="text-sm text-gray-500">
                      {cat.orderCount} orders · {cat.productCount} products
                    </p>
                  </div>
                  <p className="font-semibold text-navy-600">{formatNaira(cat.revenue)}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No category sales data</p>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-sm border border-gray-200 bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-base font-semibold text-gray-900 sm:text-lg">Top 10 Products</h2>
          <div className="space-y-3">
            {topProducts.length > 0 ? (
              topProducts.map((prod, idx) => (
                <div
                  key={prod.productId}
                  className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-6 items-center justify-center rounded-sm bg-navy-50 text-xs font-semibold text-navy-600">
                      {idx + 1}
                    </span>
                    <div>
                      <Link
                        href={`/products/${prod.productSlug}`}
                        className="font-medium text-gray-900 hover:text-navy-600"
                      >
                        {prod.productName}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {prod.unitsSold} units · {prod.orderCount} orders
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-navy-600">{formatNaira(prod.revenue)}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No product sales data</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales by State */}
        <div className="rounded-sm border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Sales by Location</h2>
          <div className="space-y-3">
            {stateSales.length > 0 ? (
              stateSales.slice(0, 10).map((state) => (
                <div
                  key={state.state}
                  className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">{state.state}</p>
                    <p className="text-sm text-gray-500">{state.orderCount} orders</p>
                  </div>
                  <p className="font-semibold text-navy-600">{formatNaira(state.revenue)}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No location data</p>
            )}
          </div>
        </div>

        {/* Recent Large Orders */}
        <div className="rounded-sm border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Recent Large Orders (₦50,000+)
          </h2>
          <div className="space-y-3">
            {largeOrders.length > 0 ? (
              largeOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-navy-600 hover:underline"
                    >
                      #{order.number}
                    </Link>
                    <p className="text-sm text-gray-500">
                      {order.email} · {order.itemCount} items
                    </p>
                    <p className="text-xs text-gray-400">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <p className="font-semibold text-gray-900">{formatNaira(order.total)}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No large orders in this period</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Sales Analytics</h1>
      </div>

      <PeriodSelector />

      <Suspense
        fallback={
          <div className="flex h-96 items-center justify-center">
            <div className="text-gray-500">Loading sales data...</div>
          </div>
        }
      >
        <SalesContent searchParams={params} />
      </Suspense>
    </div>
  );
}
