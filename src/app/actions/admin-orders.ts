'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { orderStatus } from '@/db/schema';
import { assertAdmin } from '@/lib/session';
import { setOrderStatus } from '@/server/orders';

const schema = z.object({ orderId: z.string().min(1), status: z.enum(orderStatus.enumValues), note: z.string().trim().max(300).optional() });

export async function updateOrderStatus(_prev: { ok: boolean; message: string } | null, formData: FormData) {
  await assertAdmin();
  const parsed = schema.safeParse({ orderId: formData.get('orderId'), status: formData.get('status'), note: formData.get('note') || undefined });
  if (!parsed.success) return { ok: false, message: 'Choose a valid status.' };
  await setOrderStatus(parsed.data.orderId, parsed.data.status, parsed.data.note);
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath('/admin/orders');
  return { ok: true, message: 'Status updated and customer notified.' };
}
