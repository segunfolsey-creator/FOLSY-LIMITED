'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/session';
import {
  createDeliveryTracking,
  updateDeliveryLocation,
  updateDeliveryStatus,
  assignCourier,
  geocodeAddress,
} from '@/lib/tracking';
import type { DeliveryLocation } from '@/db/schema';

const assignCourierSchema = z.object({
  trackingId: z.string().uuid(),
  courierName: z.string().min(2),
  courierPhone: z.string().min(10),
  courierVehicle: z.string().optional(),
});

const updateLocationSchema = z.object({
  trackingId: z.string().uuid(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  address: z.string(),
});

const updateStatusSchema = z.object({
  trackingId: z.string().uuid(),
  status: z.enum(['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed']),
});

type State = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string>;
  trackingNumber?: string;
} | null;

export async function createTracking(
  _prevState: State,
  formData: FormData,
): Promise<State> {
  try {
    await requireAdmin();
    
    const orderId = formData.get('orderId') as string;
    
    if (!orderId) {
      return { error: 'Order ID is required' };
    }

    const tracking = await createDeliveryTracking(orderId);
    
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath('/admin/deliveries');
    
    return {
      success: true,
      trackingNumber: tracking.trackingNumber,
    };
  } catch (error) {
    console.error('Error creating tracking:', error);
    return { error: 'Failed to create tracking' };
  }
}

export async function assignCourierAction(
  _prevState: State,
  formData: FormData,
): Promise<State> {
  try {
    await requireAdmin();
    
    const rawData = {
      trackingId: formData.get('trackingId'),
      courierName: formData.get('courierName'),
      courierPhone: formData.get('courierPhone'),
      courierVehicle: formData.get('courierVehicle') || undefined,
    };

    const result = assignCourierSchema.safeParse(rawData);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      return { errors };
    }

    const data = result.data;

    await assignCourier(
      data.trackingId,
      data.courierName,
      data.courierPhone,
      data.courierVehicle,
    );

    revalidatePath('/admin/deliveries');
    
    return { success: true };
  } catch (error) {
    console.error('Error assigning courier:', error);
    return { error: 'Failed to assign courier' };
  }
}

export async function updateLocationAction(
  _prevState: State,
  formData: FormData,
): Promise<State> {
  try {
    await requireAdmin();
    
    const rawData = {
      trackingId: formData.get('trackingId'),
      latitude: formData.get('latitude'),
      longitude: formData.get('longitude'),
      address: formData.get('address'),
    };

    const result = updateLocationSchema.safeParse(rawData);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      return { errors };
    }

    const data = result.data;

    const location: DeliveryLocation = {
      latitude: data.latitude,
      longitude: data.longitude,
      address: data.address,
      timestamp: new Date().toISOString(),
    };

    await updateDeliveryLocation(data.trackingId, location);

    revalidatePath('/admin/deliveries');
    
    return { success: true };
  } catch (error) {
    console.error('Error updating location:', error);
    return { error: 'Failed to update location' };
  }
}

export async function updateStatusAction(
  _prevState: State,
  formData: FormData,
): Promise<State> {
  try {
    await requireAdmin();
    
    const rawData = {
      trackingId: formData.get('trackingId'),
      status: formData.get('status'),
    };

    const result = updateStatusSchema.safeParse(rawData);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      return { errors };
    }

    const data = result.data;

    const actualDeliveryTime = data.status === 'delivered' ? new Date() : undefined;

    await updateDeliveryStatus(data.trackingId, data.status, actualDeliveryTime);

    revalidatePath('/admin/deliveries');
    
    return { success: true };
  } catch (error) {
    console.error('Error updating status:', error);
    return { error: 'Failed to update status' };
  }
}

export async function geocodeAddressAction(address: string): Promise<DeliveryLocation | null> {
  try {
    await requireAdmin();
    return await geocodeAddress(address);
  } catch (error) {
    console.error('Error geocoding address:', error);
    return null;
  }
}
