import Link from 'next/link';
import { and, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { order, orderStatus } from '@/db/schema';
import { cn, formatDateTime, formatNaira } from '@/lib/format';
import { ORDER_STATUS_LABEL, PAYMENT_LABEL } from '@/lib/pricing';
import { PageHeader, StatusPill, td, th } from '../ui';

export const metadata = { title: 'Orders' };

export default async function AdminOrders(props: PageProps<'/admin/orders'>) {
  const sp = await props.searchParams;
  const status = typeof sp.status === 'string' && (orderStatus.enumValues as readonly string[]).includes(sp.status) ? (sp.status as (typeof orderStatus.enumValues)[number]) : undefined;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const conds: SQL[] = [];
  if (status) conds.push(eq(order.status, status));
  if (q) conds.push(or(ilike(order.number, `%${q}%`), ilike(order.email, `%${q}%`), sql`${order.shippingAddress}->>'fullName' ILIKE ${'%' + q + '%'}`)!);
  const [rows, counts] = await Promise.all([
    db.select().from(order).where(conds.length ? and(...conds) : undefined).orderBy(desc(order.createdAt)).limit(100),
    db.select({ status: order.status, n: sql<number>`COUNT(*)::int` }).from(order).groupBy(order.status),
  ]);
  const count = (s?: string) => (s ? counts.find((c) => c.status === s)?.n ?? 0 : counts.reduce((a, c) => a + c.n, 0));

  return (
    <div>
      <PageHeader title="Orders" />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {[undefined, ...orderStatus.enumValues].map((s) => (
            <Link
              key={s ?? 'all'}
              href={s ? `/admin/orders?status=${s}` : '/admin/orders'}
              className={cn('rounded-full px-3 py-1.5 text-sm whitespace-nowrap', status === s ? 'bg-ink text-paper' : 'bg-paper hover:bg-mist-deep')}
            >
              {s ? ORDER_STATUS_LABEL[s] : 'All'} <span className="text-xs opacity-60 tabular">{count(s)}</span>
            </Link>
          ))}
        </div>
        <form className="sm:ml-auto">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="oq" className="sr-only">Search orders</label>
          <input id="oq" name="q" defaultValue={q} placeholder="Order number, email or name" className="field h-9 w-full text-sm sm:w-64" />
        </form>
      </div>
      <div className="mb-4 overflow-x-auto rounded-sm border border-line bg-paper shadow-sm">
        <div className="text-xs text-ink-faint px-3 py-2 border-b border-line sm:hidden">Swipe to see more →</div>
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line">
            <tr><th className={th}>Order</th><th className={th}>Date</th><th className={th}>Customer</th><th className={th}>Payment</th><th className={th}>Status</th><th className={cn(th, 'text-right')}>Total</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-mist/60">
                <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold hover:underline">{o.number}</Link></td>
                <td className={cn(td, 'text-ink-soft')}>{formatDateTime(o.createdAt)}</td>
                <td className={td}>{o.shippingAddress.fullName}<br /><span className="text-xs text-ink-soft">{o.email}</span></td>
                <td className={td}>{PAYMENT_LABEL[o.paymentMethod]}<br /><span className={cn('text-xs', o.paymentStatus === 'paid' ? 'text-ok' : 'text-ink-soft')}>{o.paymentStatus}</span></td>
                <td className={td}><StatusPill status={o.status} /></td>
                <td className={cn(td, 'text-right font-semibold tabular')}>{formatNaira(o.total)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-soft">No orders match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
