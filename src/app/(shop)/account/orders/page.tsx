import type { Metadata } from 'next';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { order } from '@/db/schema';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/button';
import { requireUser } from '@/lib/session';
import { OrderList } from '../order-list';

export const metadata: Metadata = { title: 'Orders', robots: { index: false } };

export default async function OrdersPage() {
  const user = await requireUser('/account/orders');
  const orders = await db.query.order.findMany({ where: eq(order.userId, user.id), orderBy: [desc(order.createdAt)], with: { items: true } });
  return (
    <section>
      <h2 className="mb-4 text-xl font-bold font-semiwide">Orders</h2>
      {orders.length ? (
        <OrderList orders={orders} />
      ) : (
        <EmptyState title="No orders yet" body="Orders you place while signed in show up here.">
          <ButtonLink href="/shop">Start shopping</ButtonLink>
        </EmptyState>
      )}
    </section>
  );
}
