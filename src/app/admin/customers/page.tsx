import { desc, ilike, inArray, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { analyticsEvent, bannedIp, order, user } from '@/db/schema';
import { cn, formatDate, formatNaira } from '@/lib/format';
import { PageHeader, td, th } from '../ui';
import { CustomerIpBan } from './customer-ip-ban';

export const metadata = { title: 'Customers' };

export default async function Customers(props: PageProps<'/admin/customers'>) {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
      orders: sql<number>`(SELECT COUNT(*)::int FROM ${order} WHERE ${order.userId} = "user"."id" AND ${order.status} NOT IN ('cancelled','pending_payment'))`,
      spent: sql<number>`(SELECT COALESCE(SUM(${order.total}),0)::int FROM ${order} WHERE ${order.userId} = "user"."id" AND ${order.status} NOT IN ('cancelled','pending_payment','refunded'))`,
      lastIp: sql<string | null>`(SELECT ae.ip FROM ${analyticsEvent} ae WHERE ae.user_id = "user"."id" AND ae.ip IS NOT NULL ORDER BY ae.created_at DESC LIMIT 1)`,
    })
    .from(user)
    .where(q ? or(ilike(user.name, `%${q}%`), ilike(user.email, `%${q}%`)) : undefined)
    .orderBy(desc(user.createdAt))
    .limit(200);

  const ips = rows.map((r) => r.lastIp).filter(Boolean) as string[];
  const bannedIps = ips.length
    ? await db.select({ ip: bannedIp.ip, id: bannedIp.id }).from(bannedIp).where(inArray(bannedIp.ip, ips))
    : [];
  const bannedIpSet = new Set(bannedIps.map((b) => b.ip));
  const banIdByIp = Object.fromEntries(bannedIps.map((b) => [b.ip, b.id]));
  return (
    <div>
      <PageHeader title="Customers">
        <form className="w-full sm:w-auto">
          <label htmlFor="cq" className="sr-only">Search customers</label>
          <input id="cq" name="q" defaultValue={q} placeholder="Name or email" className="field h-9 w-full text-sm sm:w-64" />
        </form>
      </PageHeader>
      <div className="mb-4 overflow-x-auto rounded-sm border border-line bg-paper shadow-sm">
        <div className="text-xs text-ink-faint px-3 py-2 border-b border-line sm:hidden">Swipe to see more →</div>
        <table className="w-full min-w-[700px] text-sm">
          <thead className="border-b border-line">
            <tr><th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>Joined</th><th className={cn(th, 'text-right')}>Orders</th><th className={cn(th, 'text-right')}>Spent</th><th className={th}>Last IP</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((c) => (
              <tr key={c.id}>
                <td className={td}>
                  <span className="font-semibold">{c.name}</span>
                  {c.role === 'admin' && <span className="ml-2 rounded-full bg-adire-wash px-2 py-0.5 text-xs font-semibold text-adire">Admin</span>}
                  <br />
                  <a href={`mailto:${c.email}`} className="text-xs text-ink-soft hover:underline">{c.email}</a>
                </td>
                <td className={cn(td, 'text-ink-soft')}>{c.phone ?? '—'}</td>
                <td className={cn(td, 'text-ink-soft')}>{formatDate(c.createdAt)}</td>
                <td className={cn(td, 'text-right tabular')}>{c.orders}</td>
                <td className={cn(td, 'text-right font-semibold tabular')}>{formatNaira(c.spent)}</td>
                <td className={td}>
                  {c.lastIp ? (
                    <CustomerIpBan
                      ip={c.lastIp}
                      isBanned={bannedIpSet.has(c.lastIp)}
                      banId={banIdByIp[c.lastIp] ?? null}
                    />
                  ) : (
                    <span className="text-ink-faint text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-soft">No customers match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
