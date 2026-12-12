import type { Metadata } from 'next';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { address } from '@/db/schema';
import { requireUser } from '@/lib/session';
import { AddressBook } from './address-book';

export const metadata: Metadata = { title: 'Addresses', robots: { index: false } };

export default async function AddressesPage() {
  const user = await requireUser('/account/addresses');
  const rows = await db.select().from(address).where(eq(address.userId, user.id)).orderBy(desc(address.isDefault), asc(address.createdAt));
  return <AddressBook addresses={rows.map((a) => ({ ...a, line2: a.line2 ?? '' }))} />;
}
