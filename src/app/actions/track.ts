'use server';

import { and, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { order } from '@/db/schema';

export async function trackOrder(_prev: { error: string } | null, formData: FormData) {
  const number = String(formData.get('number') ?? '').trim().toUpperCase();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!number || !email) return { error: 'Enter your order number and the email you used.' };
  const [o] = await db
    .select({ number: order.number, token: order.accessToken })
    .from(order)
    .where(and(eq(order.number, number.startsWith('FL-') ? number : `FL-${number}`), eq(order.email, email)));
  if (!o) return { error: 'We couldn’t find an order with those details. Check the number in your confirmation email.' };
  redirect(`/order/${o.number}?t=${o.token}`);
}
