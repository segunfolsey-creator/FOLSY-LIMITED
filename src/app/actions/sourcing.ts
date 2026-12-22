'use server';

import { db } from '@/db';
import { sourcingRequest, user } from '@/db/schema';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { z } from 'zod';

const requestSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  category: z.enum([
    'clothing',
    'general_merchandise',
    'electronics',
    'electricals',
    'importation',
    'exportation',
    'contracts',
    'supplies',
    'vehicles',
    'other',
  ]),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(20, 'Please provide a detailed description (at least 20 characters)'),
  quantity: z.string().optional(),
  timeline: z.string().optional(),
  budgetMin: z.coerce.number().int().min(0).optional(),
  budgetMax: z.coerce.number().int().min(0).optional(),
  deliveryLocation: z.string().optional(),
});

type State = {
  success?: boolean;
  error?: string;
  errors?: Record<string, string>;
  requestNumber?: string;
  accessLink?: string;
} | null;

export async function submitSourcingRequest(_prevState: State, formData: FormData): Promise<State> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    const rawData = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      category: formData.get('category'),
      title: formData.get('title'),
      description: formData.get('description'),
      quantity: formData.get('quantity') || undefined,
      timeline: formData.get('timeline') || undefined,
      budgetMin: formData.get('budgetMin') || undefined,
      budgetMax: formData.get('budgetMax') || undefined,
      deliveryLocation: formData.get('deliveryLocation') || undefined,
    };

    const result = requestSchema.safeParse(rawData);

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

    // Generate request number: REQ-YYYYMMDD-XXXX
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    const requestNumber = `REQ-${dateStr}-${random}`;

    const [newRequest] = await db
      .insert(sourcingRequest)
      .values({
        requestNumber,
        userId: session?.user?.id,
        email: data.email,
        name: data.name,
        phone: data.phone,
        category: data.category,
        title: data.title,
        description: data.description,
        quantity: data.quantity,
        preferredTimeline: data.timeline,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        deliveryLocation: data.deliveryLocation,
      })
      .returning();

    // Send notification email to admin (implement email service later)
    // await sendEmail({
    //   to: process.env.NEXT_PUBLIC_SUPPORT_EMAIL!,
    //   subject: `New Sourcing Request: ${requestNumber}`,
    //   ...
    // });

    const accessLink = `/services/requests/${newRequest.id}?token=${newRequest.accessToken}`;

    return {
      success: true,
      requestNumber: newRequest.requestNumber,
      accessLink,
    };
  } catch (error) {
    console.error('Error submitting sourcing request:', error);
    return {
      error: 'Failed to submit request. Please try again.',
    };
  }
}
