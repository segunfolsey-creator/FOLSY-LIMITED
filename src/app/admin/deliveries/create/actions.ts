'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/session';
import { createDeliveryForOrder } from '@/server/delivery';

export async function createDeliveryAction(orderId: string) {
  await requireAdmin();

  const result = await createDeliveryForOrder(orderId);

  if (!result.ok) {
    return { ok: false as const, error: result.reason };
  }

  revalidatePath('/admin/deliveries');
  revalidatePath('/admin/orders');

  return { ok: true as const, deliveryId: result.delivery.id };
}
