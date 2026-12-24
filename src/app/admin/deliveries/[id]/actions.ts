'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/session';
import {
  assignCourierToDelivery,
  updateDeliveryLocationAdmin,
  changeDeliveryStatus,
} from '@/server/delivery';
import { geocodeAddress } from '@/lib/tracking';
import type { DeliveryLocation } from '@/db/schema';

export async function assignCourierAction(
  deliveryId: string,
  courierData: { name: string; phone: string; vehicle?: string }
) {
  await requireAdmin();

  const result = await assignCourierToDelivery(deliveryId, courierData);

  revalidatePath(`/admin/deliveries/${deliveryId}`);
  revalidatePath('/admin/deliveries');

  return result;
}

export async function updateLocationAction(
  deliveryId: string,
  data: { location?: DeliveryLocation; address?: string }
) {
  await requireAdmin();

  let location: DeliveryLocation;

  if (data.location) {
    location = data.location;
  } else if (data.address) {
    const geocoded = await geocodeAddress(data.address);
    if (!geocoded) {
      return { ok: false as const, error: 'Could not geocode address. Please use coordinates instead.' };
    }
    location = geocoded;
  } else {
    return { ok: false as const, error: 'Either location or address is required' };
  }

  const result = await updateDeliveryLocationAdmin(deliveryId, location);

  revalidatePath(`/admin/deliveries/${deliveryId}`);
  revalidatePath('/admin/deliveries');

  return result;
}

export async function updateStatusAction(
  deliveryId: string,
  data: { status: string; notes?: string }
) {
  await requireAdmin();

  const result = await changeDeliveryStatus(deliveryId, data.status, data.notes);

  revalidatePath(`/admin/deliveries/${deliveryId}`);
  revalidatePath('/admin/deliveries');
  revalidatePath('/admin/orders');

  return result;
}
