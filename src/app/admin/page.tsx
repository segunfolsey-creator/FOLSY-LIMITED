import Link from 'next/link';
import { and, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { analyticsEvent, bannedIp, order } from '@/db/schema';
import { RevenueChart } from '@/components/admin/revenue-chart';
import { RecentVisitorIps } from '@/components/admin/recent-visitor-ips';
import { cn, formatDateTime, formatNaira } from '@/lib/format';
import { requireAdmin } from '@/lib/session';
import { getDashboard } from '@/server/admin';
import { expireStaleOrders } from '@/server/orders';
import { Panel, StatusPill } from './ui';

export const metadata = { title: 'Overview' };

const OWNER_EMAIL = 'segunFOLSY@gmail.com';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function Change({ value }: { value: number | null }) {
  if (value === null) return <span className="text-xs text-ink-faint">No prior data</span>;
  return (
    <span className={cn('text-xs font-semibold', value >= 0 ? 'text-ok' : 'text-sale')}>
      {value >= 0 ? '▲' : '▼'} {Math.abs(value)}% vs previous 30 days
    </span>
  );
}

export default async function AdminHome() {
  await expireStaleOrders();
  const [admin, d, [flaggedCount], recentIpRows] = await Promise.all([
    requireAdmin(),
    getDashboard(30),
    db.select({ n: sql<number>`COUNT(*)::int` }).from(order).where(eq(order.status, 'flagged')),
    db
      .select({
        ip: analyticsEvent.ip,
        country: analyticsEvent.country,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(analyticsEvent)
      .where(and(
        gte(analyticsEvent.createdAt, new Date(Date.now() - 60 * 60 * 1000)),
        sql`${analyticsEvent.ip} IS NOT NULL`,
      ))
      .groupBy(analyticsEvent.ip, analyticsEvent.country)
      .orderBy(desc(sql`COUNT(*)`))
      .limit(10),
  ]);

  const recentIps = recentIpRows as { ip: string | null; country: string | null; count: number }[];
  const ipsToCheck = recentIps.map((r) => r.ip).filter(Boolean) as string[];
  const bannedRows = ipsToCheck.length
    ? await db.select({ ip: bannedIp.ip, id: bannedIp.id }).from(bannedIp).where(inArray(bannedIp.ip, ipsToCheck))
    : [];
  const bannedIpList = bannedRows.map((b) => b.ip);
  const banIdByIp = Object.fromEntries(bannedRows.map((b) => [b.ip, b.id]));

  const flagged = flaggedCount?.n ?? 0;
  const firstName = admin.name.split(' ')[0] || 'Boss';
  const isOwner = admin.email.toLowerCase() === OWNER_EMAIL;

  return (
    <div className="space-y-6">
      {flagged > 0 && (
        <Link
          href="/admin/security"
          className="block rounded-sm border border-sale bg-sale/10 px-5 py-4 text-sm font-semibold text-sale"
        >
          🚨 {flagged} order{flagged === 1 ? '' : 's'} flagged for fraud review — approve or cancel {' '}
          {flagged === 1 ? 'it' : 'them'} now.
        </Link>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div>
          {isOwner ? (
            <>
              <p className="text-sm text-ink-soft">{greeting()},</p>
              <h1 className="text-2xl font-extrabold font-wide sm:text-3xl">
                Welcome back, {firstName} 👋
              </h1>
              <p className="mt-1 text-sm text-ink-soft">
                FOLSY is yours — here&apos;s how the store is doing.
              </p>
            </>
          ) : (
            <h1 className="text-2xl font-extrabold font-wide sm:text-3xl">Overview</h1>
          )}
        </div>
        <p className="text-sm text-ink-soft">Last 30 days</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel>
          <p className="text-xs text-ink-soft sm:text-sm">Revenue</p>
          <p className="mt-1 text-2xl font-bold tabular sm:text-3xl">{formatNaira(d.revenue)}</p>
          <Change value={d.revenueChange} />
        </Panel>
        <Panel>
          <p className="text-xs text-ink-soft sm:text-sm">Orders</p>
          <p className="mt-1 text-2xl font-bold tabular sm:text-3xl">{d.orders}</p>
          <Change value={d.ordersChange} />
        </Panel>
        <Panel>
          <p className="text-xs text-ink-soft sm:text-sm">Average order</p>
          <p className="mt-1 text-2xl font-bold tabular sm:text-3xl">{formatNaira(d.aov)}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-ink-soft sm:text-sm">New customers</p>
          <p className="mt-1 text-2xl font-bold tabular sm:text-3xl">{d.newCustomers}</p>
          {d.pendingReviews > 0 && (
            <Link href="/admin/reviews" className="text-xs font-semibold text-adire hover:underline">{d.pendingReviews} reviews to moderate</Link>
          )}
        </Panel>
      </div>

      <Panel title="Daily revenue">
        <RevenueChart data={d.series} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Latest orders" action={<Link href="/admin/orders" className="text-sm font-semibold text-adire hover:underline">All orders</Link>}>
          {d.recent.length === 0 ? (
            <p className="text-sm text-ink-soft">No orders yet. They’ll appear here as soon as customers check out.</p>
          ) : (
            <ul className="divide-y divide-line">
              {d.recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-4 py-3 text-sm hover:bg-mist/60">
                    <span className="w-28 font-semibold">{o.number}</span>
                    <span className="flex-1 truncate text-ink-soft">{o.shippingAddress.fullName}</span>
                    <span className="hidden text-xs text-ink-faint sm:block">{formatDateTime(o.createdAt)}</span>
                    <StatusPill status={o.status} />
                    <span className="w-24 text-right font-semibold tabular">{formatNaira(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="space-y-6">
          <Panel title="Running low">
            {d.lowStock.length === 0 ? (
              <p className="text-sm text-ink-soft">Every variant has 3 or more in stock.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {d.lowStock.map((v) => (
                  <li key={v.id} className="flex items-center justify-between gap-3">
                    <Link href={`/admin/products/${v.productId}`} className="truncate hover:underline">
                      {v.name} <span className="text-ink-soft">({v.color} / {v.size})</span>
                    </Link>
                    <span className={cn('font-semibold tabular', v.stock === 0 ? 'text-sale' : 'text-ink')}>{v.stock === 0 ? 'Sold out' : `${v.stock} left`}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Best sellers">
            <ol className="space-y-2 text-sm">
              {d.topProducts.map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <Link href={`/admin/products/${p.id}`} className="truncate hover:underline">{p.name}</Link>
                  <span className="text-ink-soft tabular">{p.sold} sold</span>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel title="Recent visitor IPs" action={<span className="text-xs text-ink-soft">Last hour</span>}>
            <RecentVisitorIps visitors={recentIps} bannedIps={bannedIpList} banIdMap={banIdByIp} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
