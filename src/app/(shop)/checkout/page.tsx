import type { Metadata } from 'next';
import { asc, desc, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { address } from '@/db/schema';
import { features } from '@/lib/config';
import { getSession } from '@/lib/session';
import { getCartView } from '@/server/cart';
import { CheckoutForm } from './checkout-form';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage() {
  const [session, cart] = await Promise.all([getSession(), getCartView()]);
  if (cart.items.length === 0) redirect('/cart');

  const addresses = session
    ? await db.select().from(address).where(eq(address.userId, session.user.id)).orderBy(desc(address.isDefault), asc(address.createdAt))
    : [];

  return (
    <div className="container-x pt-8">
      <h1 className="text-4xl font-extrabold font-wide">Checkout</h1>
      <CheckoutForm
        user={session ? { name: session.user.name, email: session.user.email, phone: session.user.phone ?? '' } : null}
        addresses={addresses.map((a) => ({ id: a.id, label: a.label, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 ?? '', city: a.city, state: a.state }))}
        onlinePayment={features.flutterwave}
      />
    </div>
  );
}
