'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  TrendingUp, Users, Clock, ShoppingBag, Eye, Search,
  Heart, Star, BarChart3, RefreshCw, FileText, Package,
  ArrowUp, ArrowDown, Minus, AlertTriangle,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';

// ─── Types ────────────────────────────────────────────────────────────────────
interface AnalyticsData {
  days: number;
  sessionStats:      { total_sessions: string; avg_duration_sec: string; avg_pages: string; bounces: string };
  topProducts:       { product_id: string; product_name: string; category: string; views: string; unique_views: string }[];
  leastProducts:     { product_id: string; product_name: string; category: string; views: string; purchases: string }[];
  topSearches:       { search_query: string; count: string }[];
  salesByDay:        { day: string; order_count: string; revenue: string }[];
  categoryBreakdown: { category: string; views: string }[];
  cartAbandon:       { carts_started: string; carts_purchased: string };
  fulfillmentSplit:  { fulfillment_type: string; count: string }[];
  reviewStats:       { total_reviews: string; avg_rating: string };
  bounceRate:        { total: string; bounces: string };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDuration(sec: number): string {
  if (!sec || sec < 0) return '0s';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return `${m}m ${s}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function pct(a: number, b: number): string {
  if (!b) return '0%';
  return `${Math.round((a / b) * 100)}%`;
}

// ─── Mini bar chart ───────────────────────────────────────────────────────────
function MiniBar({ value, max, color = '#C0392B', label }: { value: number; max: number; color?: string; label?: string }) {
  const width = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 4;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
      {label && <span className="text-xs text-gray-500 w-8 text-right tabular-nums">{label}</span>}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color = '#C0392B', trend }: {
  icon: React.FC<any>; label: string; value: string | number;
  sub?: string; color?: string; trend?: 'up' | 'down' | 'flat';
}) {
  return (
    <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          <Icon size={18} style={{ color }} />
        </div>
        {trend && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
            trend === 'up' ? 'bg-green-100 text-green-700' :
            trend === 'down' ? 'bg-red-100 text-red-700' :
            'bg-gray-100 text-gray-500'
          }`}>
            {trend === 'up' ? <ArrowUp size={9} /> : trend === 'down' ? <ArrowDown size={9} /> : <Minus size={9} />}
            {trend}
          </span>
        )}
      </div>
      <p className="font-heading text-2xl font-bold text-[#1A1A1A]">{value}</p>
      <p className="text-xs font-semibold text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-[10px] text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

// ─── Auto-generated written report ────────────────────────────────────────────
function generateReport(data: AnalyticsData): string {
  const sessions     = parseInt(data.sessionStats.total_sessions) || 0;
  const avgDur       = parseInt(data.sessionStats.avg_duration_sec) || 0;
  const avgPages     = parseFloat(data.sessionStats.avg_pages) || 0;
  const bounces      = parseInt(data.bounceRate.bounces) || 0;
  const totalVisits  = parseInt(data.bounceRate.total) || 0;
  const bounceRate   = totalVisits > 0 ? Math.round((bounces / totalVisits) * 100) : 0;
  const cartStarted  = parseInt(data.cartAbandon.carts_started) || 0;
  const cartBought   = parseInt(data.cartAbandon.carts_purchased) || 0;
  const abandonRate  = cartStarted > 0 ? Math.round(((cartStarted - cartBought) / cartStarted) * 100) : 0;
  const topProduct   = data.topProducts[0];
  const leastProduct = data.leastProducts[0];
  const topSearch    = data.topSearches[0];
  const totalRev     = data.salesByDay.reduce((s, d) => s + parseInt(d.revenue || '0'), 0);
  const avgRating    = parseFloat(data.reviewStats.avg_rating) || 0;
  const totalReviews = parseInt(data.reviewStats.total_reviews) || 0;
  const delivery     = data.fulfillmentSplit.find(f => f.fulfillment_type === 'delivery');
  const pickup       = data.fulfillmentSplit.find(f => f.fulfillment_type === 'pickup');
  const topCat       = data.categoryBreakdown[0];

  const lines: string[] = [];
  const period = `the last ${data.days} days`;

  lines.push(`📊 **Folsey Limited Analytics Report — ${data.days}-Day Summary**\n`);

  lines.push(`**🧑‍💻 Audience**`);
  if (sessions > 0) {
    lines.push(`Over ${period}, the store received **${sessions.toLocaleString()} visits**. Customers spent an average of **${fmtDuration(avgDur)}** on the site, browsing about **${avgPages.toFixed(1)} pages** per visit.`);
    if (bounceRate > 60) {
      lines.push(`The bounce rate is **${bounceRate}%**, which is relatively high. Consider making the homepage more engaging or adding a stronger call-to-action to encourage customers to browse further.`);
    } else if (bounceRate > 40) {
      lines.push(`The bounce rate is **${bounceRate}%** — moderate. Most customers are exploring beyond the first page.`);
    } else {
      lines.push(`The bounce rate is a healthy **${bounceRate}%** — most customers are browsing multiple sections.`);
    }
  } else {
    lines.push(`No visitor data recorded yet for ${period}. Once customers start browsing, their session data will appear here.`);
  }

  lines.push(`\n**🛍️ Products**`);
  if (topProduct) {
    lines.push(`Your most viewed product is **"${topProduct.product_name}"** with **${topProduct.views} views** from ${topProduct.unique_views} unique visitors.`);
  }
  if (leastProduct && leastProduct.product_id !== topProduct?.product_id) {
    const leastPurchases = parseInt(leastProduct.purchases) || 0;
    if (leastPurchases === 0) {
      lines.push(`**"${leastProduct.product_name}"** has received views but **no purchases yet**. Consider reducing its price, improving the product images, or featuring it more prominently.`);
    } else {
      lines.push(`**"${leastProduct.product_name}"** has the fewest purchases (${leastPurchases}). It may benefit from a promotional discount or better photography.`);
    }
  }
  if (topCat) {
    lines.push(`The most browsed category is **${topCat.category}** with **${topCat.views} product views**.`);
  }

  lines.push(`\n**💰 Sales**`);
  if (totalRev > 0) {
    lines.push(`Total revenue over ${period}: **₦${totalRev.toLocaleString('en-NG')}**.`);
    if (delivery && pickup) {
      lines.push(`Customers prefer **${parseInt(delivery.count) > parseInt(pickup.count) ? 'delivery' : 'pickup'}** — ${delivery.count} delivery vs ${pickup.count} pickup orders.`);
    }
  } else {
    lines.push(`No sales recorded in the database yet for this period. Sales from confirmed Flutterwave payments will appear here.`);
  }

  if (cartStarted > 0) {
    lines.push(`\n**🛒 Cart Abandonment**`);
    if (abandonRate > 70) {
      lines.push(`**${abandonRate}% of carts are abandoned** — ${cartStarted - cartBought} out of ${cartStarted} customers who added items did not complete payment. Try adding a "limited stock" urgency message or offering a small discount to push customers to checkout.`);
    } else if (abandonRate > 40) {
      lines.push(`**${abandonRate}% cart abandonment rate** — there is room to improve. Consider simplifying the checkout process or offering the WhatsApp payment option more prominently.`);
    } else {
      lines.push(`**Cart abandonment is low at ${abandonRate}%** — great job! Most customers who add to cart are completing their purchase.`);
    }
  }

  if (topSearch) {
    lines.push(`\n**🔍 Search**`);
    lines.push(`The most searched term is **"${topSearch.search_query}"** (${topSearch.count} searches). Make sure you have products that match this query, or add it as a tag on relevant items.`);
  }

  lines.push(`\n**⭐ Reviews**`);
  if (totalReviews > 0) {
    lines.push(`Customers have left **${totalReviews} reviews** with an average rating of **${avgRating.toFixed(1)}★**.`);
    if (avgRating >= 4.5) {
      lines.push(`Excellent feedback — your customers love Folsey Limited! Keep maintaining this quality.`);
    } else if (avgRating >= 4.0) {
      lines.push(`Good ratings overall. Read recent reviews to identify any recurring concerns.`);
    } else {
      lines.push(`Average rating is below 4.0. Review recent customer feedback to address common issues.`);
    }
  } else {
    lines.push(`No reviews recorded in this period.`);
  }

  lines.push(`\n**✅ Recommendations**`);
  const recs: string[] = [];
  if (bounceRate > 60) recs.push('Add a bold welcome offer (e.g. "10% off your first order") to the hero section to reduce bounce rate.');
  if (abandonRate > 50) recs.push('Add a WhatsApp follow-up for abandoned carts — message customers who added items but didn\'t checkout.');
  if (topSearch && !data.topProducts.some(p => p.product_name.toLowerCase().includes(topSearch.search_query.toLowerCase()))) {
    recs.push(`Consider adding a product matching the search term "${topSearch.search_query}" — customers are looking for it but not finding it.`);
  }
  if (leastProduct && parseInt(leastProduct.purchases || '0') === 0) {
    recs.push(`Feature "${leastProduct.product_name}" in a flash deal to boost its visibility and conversions.`);
  }
  if (recs.length === 0) recs.push('Keep up the great work — the store is performing well! Focus on growing the product catalogue and running seasonal promotions.');
  recs.forEach((r, i) => lines.push(`${i + 1}. ${r}`));

  return lines.join('\n');
}

// ─── Main Component ───────────────────────────────────────────────────────────
export const AnalyticsDashboard: React.FC = () => {
  const { formatPrice } = useShop();
  const [data,    setData]    = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [days,    setDays]    = useState(30);
  const [showReport, setShowReport] = useState(false);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('fs_token') : null;
      const res = await fetch(`/api/analytics/report?days=${days}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load analytics');
      setData(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  if (loading) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-100 p-8 text-center">
        <AlertTriangle size={40} className="text-red-400 mx-auto mb-3" />
        <p className="font-semibold text-red-600 mb-1">Could not load analytics</p>
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <p className="text-xs text-gray-400 mb-4">Make sure you have run <code className="bg-gray-100 px-1 rounded">node scripts/migrate.js</code> to create the analytics tables.</p>
        <button onClick={fetchReport} className="bg-[#C0392B] text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-[#922B21] transition-all">
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const sessions    = parseInt(data.sessionStats.total_sessions) || 0;
  const avgDur      = parseInt(data.sessionStats.avg_duration_sec) || 0;
  const avgPages    = parseFloat(data.sessionStats.avg_pages) || 0;
  const bounces     = parseInt(data.bounceRate.bounces) || 0;
  const totalVisits = parseInt(data.bounceRate.total) || 0;
  const bounceRate  = totalVisits > 0 ? Math.round((bounces / totalVisits) * 100) : 0;
  const cartStarted = parseInt(data.cartAbandon.carts_started) || 0;
  const cartBought  = parseInt(data.cartAbandon.carts_purchased) || 0;
  const abandonRate = cartStarted > 0 ? Math.round(((cartStarted - cartBought) / cartStarted) * 100) : 0;
  const totalRev    = data.salesByDay.reduce((s, d) => s + parseInt(d.revenue || '0'), 0);
  const maxDayRev   = Math.max(...data.salesByDay.map(d => parseInt(d.revenue || '0')), 1);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#1A1A1A]">Analytics Dashboard</h2>
          <p className="text-xs text-gray-500 mt-0.5">Silent data — customers are never aware of this tracking</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {[7, 30, 90].map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                days === d ? 'bg-[#C0392B] text-white' : 'bg-white border border-red-100 text-gray-600 hover:border-[#C0392B]'
              }`}
            >
              {d}d
            </button>
          ))}
          <button onClick={fetchReport} className="p-2 rounded-full border border-red-100 text-gray-500 hover:text-[#C0392B] hover:border-[#C0392B] transition-all" title="Refresh">
            <RefreshCw size={14} />
          </button>
          <button
            onClick={() => setShowReport(o => !o)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5A623] text-[#1A1A1A] text-xs font-bold hover:bg-[#d4860e] transition-all"
          >
            <FileText size={13} /> {showReport ? 'Hide' : 'Generate'} Report
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="Total Sessions"      value={sessions.toLocaleString()}        sub={`Last ${days} days`}                       color="#C0392B" />
        <StatCard icon={Clock}       label="Avg. Time on Site"   value={fmtDuration(avgDur)}               sub={`~${avgPages.toFixed(1)} pages/visit`}      color="#F5A623" />
        <StatCard icon={TrendingUp}  label="Bounce Rate"         value={`${bounceRate}%`}                  sub={`${bounces} single-page visits`}            color={bounceRate > 60 ? '#ef4444' : '#22c55e'} trend={bounceRate > 60 ? 'down' : 'up'} />
        <StatCard icon={ShoppingBag} label="Cart Abandonment"    value={`${abandonRate}%`}                 sub={`${cartStarted} carts, ${cartBought} purchased`} color={abandonRate > 60 ? '#ef4444' : '#f59e0b'} />
        <StatCard icon={TrendingUp}  label="Revenue (DB orders)" value={formatPrice(totalRev)}             sub={`Last ${days} days`}                       color="#922B21" />
        <StatCard icon={Star}        label="Avg. Review Rating"  value={`${parseFloat(data.reviewStats.avg_rating || '0').toFixed(1)}★`} sub={`${data.reviewStats.total_reviews || 0} reviews`} color="#F5A623" />
        <StatCard icon={Eye}         label="Most Viewed Product" value={data.topProducts[0]?.product_name?.slice(0, 18) || 'N/A'} sub={data.topProducts[0] ? `${data.topProducts[0].views} views` : 'No data yet'} color="#C0392B" />
        <StatCard icon={Search}      label="Top Search Term"     value={data.topSearches[0]?.search_query?.slice(0, 16) || 'N/A'} sub={data.topSearches[0] ? `${data.topSearches[0].count} searches` : 'No searches yet'} color="#0f766e" />
      </div>

      {/* Revenue chart */}
      {data.salesByDay.length > 0 && (
        <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-5">
          <h3 className="font-heading font-semibold text-[#1A1A1A] mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-[#C0392B]" /> Revenue Over Time
          </h3>
          <div className="flex items-end gap-1 h-32">
            {data.salesByDay.map((d, i) => {
              const rev = parseInt(d.revenue || '0');
              const h   = maxDayRev > 0 ? Math.max(4, Math.round((rev / maxDayRev) * 100)) : 4;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-[#922B21] to-[#E74C3C] transition-all duration-500 cursor-pointer relative"
                    style={{ height: `${h}%` }}
                    title={`${new Date(d.day).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}: ₦${rev.toLocaleString('en-NG')}`}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-white text-[9px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      ₦{rev.toLocaleString('en-NG')}
                    </div>
                  </div>
                  <span className="text-[8px] text-gray-400 rotate-45 origin-left whitespace-nowrap hidden sm:block">
                    {new Date(d.day).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Product insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Most viewed */}
        <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-red-50 flex items-center gap-2">
            <Eye size={15} className="text-[#C0392B]" />
            <h3 className="font-heading font-semibold text-[#1A1A1A] text-sm">Most Viewed Products</h3>
          </div>
          {data.topProducts.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-400 text-center">No product views recorded yet</p>
          ) : (
            <div className="divide-y divide-red-50">
              {data.topProducts.slice(0, 7).map((p, i) => {
                const maxViews = parseInt(data.topProducts[0]?.views || '1');
                return (
                  <div key={p.product_id} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-bold text-[#F5A623] w-4">{i + 1}</span>
                        <p className="text-xs font-semibold text-[#1A1A1A] truncate">{p.product_name}</p>
                      </div>
                      <span className="text-[10px] font-bold text-[#C0392B] flex-shrink-0 ml-2">{p.views} views</span>
                    </div>
                    <MiniBar value={parseInt(p.views)} max={maxViews} color="#C0392B" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Least purchased */}
        <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-red-50 flex items-center gap-2">
            <Package size={15} className="text-amber-500" />
            <h3 className="font-heading font-semibold text-[#1A1A1A] text-sm">Least Purchased Products</h3>
            <span className="ml-auto text-[9px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Needs attention</span>
          </div>
          {data.leastProducts.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-400 text-center">No data yet</p>
          ) : (
            <div className="divide-y divide-red-50">
              {data.leastProducts.slice(0, 7).map((p, i) => (
                <div key={p.product_id} className="px-5 py-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1A1A1A] truncate">{p.product_name}</p>
                    <p className="text-[10px] text-gray-400">{p.views} views</p>
                  </div>
                  <div className="flex-shrink-0 ml-2 text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      parseInt(p.purchases) === 0
                        ? 'bg-red-100 text-red-600'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {p.purchases} sales
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-red-50 flex items-center gap-2">
            <BarChart3 size={15} className="text-[#C0392B]" />
            <h3 className="font-heading font-semibold text-[#1A1A1A] text-sm">Category Interest</h3>
          </div>
          {data.categoryBreakdown.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-400 text-center">No category data yet</p>
          ) : (
            <div className="p-5 space-y-3">
              {data.categoryBreakdown.map(c => {
                const maxViews = parseInt(data.categoryBreakdown[0]?.views || '1');
                const COLORS: Record<string, string> = {
                  'women-clothing': '#C0392B',
                  'men-clothing':   '#922B21',
                  'shoes':          '#F5A623',
                  'bags':           '#d4860e',
                  'accessories':    '#14b8a6',
                  'kids':           '#22c55e',
                };
                return (
                  <div key={c.category}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-gray-700 capitalize">{c.category.replace('-', ' ')}</span>
                      <span className="text-gray-400">{c.views} views</span>
                    </div>
                    <MiniBar value={parseInt(c.views)} max={maxViews} color={COLORS[c.category] || '#C0392B'} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top searches + fulfillment split */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-red-50 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-red-50 flex items-center gap-2">
              <Search size={15} className="text-[#C0392B]" />
              <h3 className="font-heading font-semibold text-[#1A1A1A] text-sm">Top Search Terms</h3>
            </div>
            {data.topSearches.length === 0 ? (
              <p className="px-5 py-4 text-sm text-gray-400 text-center">No searches yet</p>
            ) : (
              <div className="px-5 py-3 flex flex-wrap gap-2">
                {data.topSearches.map((s, i) => (
                  <span key={i} className="bg-red-50 text-[#C0392B] text-xs font-semibold px-3 py-1 rounded-full border border-red-100">
                    {s.search_query} <span className="text-[10px] text-gray-400">×{s.count}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-5">
            <h3 className="font-heading font-semibold text-[#1A1A1A] text-sm mb-3 flex items-center gap-2">
              <ShoppingBag size={15} className="text-[#C0392B]" /> Delivery vs Pickup
            </h3>
            {data.fulfillmentSplit.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-2">No orders yet</p>
            ) : (
              <div className="flex gap-4">
                {data.fulfillmentSplit.map(f => {
                  const total = data.fulfillmentSplit.reduce((s, x) => s + parseInt(x.count), 0);
                  const p = total > 0 ? Math.round((parseInt(f.count) / total) * 100) : 0;
                  return (
                    <div key={f.fulfillment_type} className="flex-1 text-center">
                      <div className="text-2xl font-heading font-bold text-[#C0392B]">{p}%</div>
                      <div className="text-xs text-gray-500 capitalize mt-1">{f.fulfillment_type}</div>
                      <div className="text-[10px] text-gray-400">{f.count} orders</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Written Report */}
      {showReport && (
        <div className="bg-white rounded-2xl border border-red-50 shadow-sm p-6 animate-fade-in">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={16} className="text-[#F5A623]" />
            <h3 className="font-heading font-semibold text-[#1A1A1A]">Auto-Generated Report</h3>
            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold ml-auto">AI-written</span>
          </div>
          <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
            {generateReport(data).split('\n').map((line, i) => {
              if (line.startsWith('**') && line.endsWith('**')) {
                return <p key={i} className="font-heading font-bold text-[#1A1A1A] mt-4 mb-1 first:mt-0">{line.replace(/\*\*/g, '')}</p>;
              }
              if (line.startsWith('📊')) {
                return <p key={i} className="font-heading font-bold text-[#C0392B] text-base mb-3">{line}</p>;
              }
              const parts = line.split(/\*\*(.*?)\*\*/g);
              return (
                <p key={i} className={`${line === '' ? 'mt-2' : 'mb-1'}`}>
                  {parts.map((part, j) =>
                    j % 2 === 1 ? <strong key={j} className="text-[#1A1A1A]">{part}</strong> : part
                  )}
                </p>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
