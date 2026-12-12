import { desc, ilike, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { order, user } from '@/db/schema';
import { cn, formatDate, formatNaira } from '@/lib/format';
import { PageHeader, td, th } from '../ui';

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
    })
    .from(user)
    .where(q ? or(ilike(user.name, `%${q}%`), ilike(user.email, `%${q}%`)) : undefined)
    .orderBy(desc(user.createdAt))
    .limit(200);
  return (
    <div>
      <PageHeader title="Customers">
        <form>
          <label htmlFor="cq" className="sr-only">Search customers</label>
          <input id="cq" name="q" defaultValue={q} placeholder="Name or email" className="field h-9 w-64 text-sm" />
        </form>
      </PageHeader>
      <div className="overflow-x-auto rounded-sm border border-line bg-paper">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="border-b border-line">
            <tr><th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>Joined</th><th className={cn(th, 'text-right')}>Orders</th><th className={cn(th, 'text-right')}>Spent</th></tr>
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
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-ink-soft">No customers match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
