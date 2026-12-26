import type { Metadata } from 'next';
import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { order } from '@/db/schema';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/button';
import { requireUser } from '@/lib/session';
import { getWishlistIds } from '@/server/cart';
import { OrderList } from './order-list';

export const metadata: Metadata = { title: 'My account', robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser('/account');
  const [orders, wishlist] = await Promise.all([
    db.query.order.findMany({ where: eq(order.userId, user.id), orderBy: [desc(order.createdAt)], limit: 3, with: { items: true } }),
    getWishlistIds(),
  ]);
  const active = orders.filter((o) => ['confirmed', 'processing', 'shipped'].includes(o.status)).length;

  return (
    <div className="space-y-12">
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xs bg-line">
        {[
          ['On the way', active, '/account/orders'],
          ['Saved items', wishlist.length, '/wishlist'],
          ['Addresses', '', '/account/addresses'],
        ].map(([label, value, href]) => (
          <Link key={String(label)} href={String(href)} className="bg-paper p-4 sm:p-5 hover:bg-mist">
            <dt className="text-xs sm:text-sm text-ink-soft truncate">{label}</dt>
            <dd className="mt-1 text-xl sm:text-2xl font-bold tabular">{value === '' ? 'Manage' : value}</dd>
          </Link>
        ))}
      </dl>
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold font-semiwide">Recent orders</h2>
          {orders.length > 0 && <Link href="/account/orders" className="link text-sm font-semibold">All orders</Link>}
        </div>
        {orders.length ? (
          <OrderList orders={orders} />
        ) : (
          <EmptyState title="No orders yet" body="When you place an order, you can track it here from packing to your door.">
            <ButtonLink href="/shop?sort=newest">Shop new in</ButtonLink>
          </EmptyState>
        )}
      </section>
    </div>
  );
}
