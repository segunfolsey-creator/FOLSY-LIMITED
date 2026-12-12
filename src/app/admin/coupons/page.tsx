import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { coupon } from '@/db/schema';
import { CouponManager } from './coupon-manager';

export const metadata = { title: 'Discounts' };

export default async function Coupons() {
  const rows = await db.select().from(coupon).orderBy(desc(coupon.createdAt));
  return <CouponManager coupons={rows.map((c) => ({ ...c, endsAt: c.endsAt ? c.endsAt.toISOString().slice(0, 10) : '', expired: Boolean(c.endsAt && c.endsAt < new Date()) }))} />;
}
