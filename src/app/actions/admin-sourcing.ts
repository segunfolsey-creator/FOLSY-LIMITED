'use server';

import { db } from '@/db';
import { sourcingRequest, sourcingQuote } from '@/db/schema';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { logger } from '@/lib/logger';

const quoteSchema = z.object({
  requestId: z.string().uuid(),
  quotedPrice: z.coerce.number().int().min(0),
  breakdown: z.string().optional(),
  terms: z.string().optional(),
  deliveryTimeline: z.string().optional(),
  validUntil: z.string().optional().transform((val) => val ? new Date(val) : undefined),
});

const statusSchema = z.object({
  requestId: z.string().uuid(),
  status: z.enum([
    'pending',
    'reviewing',
    'quoted',
    'negotiating',
    'confirmed',
    'completed',
    'cancelled',
  ]),
  adminNotes: z.string().optional(),
});

type State = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string>;
} | null;

export async function createQuote(_prevState: State, formData: FormData): Promise<State> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session?.user || session.user.role !== 'admin') {
      return { error: 'Unauthorized' };
    }

    const rawData = {
      requestId: formData.get('requestId'),
      quotedPrice: formData.get('quotedPrice'),
      breakdown: formData.get('breakdown') || undefined,
      terms: formData.get('terms') || undefined,
      deliveryTimeline: formData.get('deliveryTimeline') || undefined,
      validUntil: formData.get('validUntil') || undefined,
    };

    const result = quoteSchema.safeParse(rawData);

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

    await db.insert(sourcingQuote).values({
      requestId: data.requestId,
      quotedPrice: data.quotedPrice,
      breakdown: data.breakdown,
      terms: data.terms,
      deliveryTimeline: data.deliveryTimeline,
      validUntil: data.validUntil,
      createdBy: session.user.id,
    });

    // Update request status to 'quoted'
    await db
      .update(sourcingRequest)
      .set({ status: 'quoted', updatedAt: new Date() })
      .where(eq(sourcingRequest.id, data.requestId));

    // Send notification email to client (implement later)
    // await sendEmail({
    //   to: request.email,
    //   subject: `Quote Ready for Request ${request.requestNumber}`,
    //   ...
    // });

    revalidatePath(`/admin/sourcing/${data.requestId}`);
    revalidatePath('/admin/sourcing');

    return { success: true };
  } catch (error) {
    logger.error({ err: error, context: 'createQuote' }, 'Failed to create quote');
    return { error: 'Failed to create quote. Please try again.' };
  }
}

export async function updateRequestStatus(_prevState: State, formData: FormData): Promise<State> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session?.user || session.user.role !== 'admin') {
      return { error: 'Unauthorized' };
    }

    const rawData = {
      requestId: formData.get('requestId'),
      status: formData.get('status'),
      adminNotes: formData.get('adminNotes') || undefined,
    };

    const result = statusSchema.safeParse(rawData);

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

    await db
      .update(sourcingRequest)
      .set({
        status: data.status,
        adminNotes: data.adminNotes,
        updatedAt: new Date(),
      })
      .where(eq(sourcingRequest.id, data.requestId));

    revalidatePath(`/admin/sourcing/${data.requestId}`);
    revalidatePath('/admin/sourcing');

    return { success: true };
  } catch (error) {
    logger.error({ err: error, context: 'updateRequestStatus' }, 'Failed to update request status');
    return { error: 'Failed to update status. Please try again.' };
  }
}
