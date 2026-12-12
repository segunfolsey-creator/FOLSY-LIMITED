'use server';

import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { order, orderItem, review } from '@/db/schema';
import { getSession } from '@/lib/session';

const schema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1, 'Choose a star rating.').max(5),
  title: z.string().trim().min(3, 'Add a short headline.').max(80),
  body: z.string().trim().min(15, 'Tell us a bit more — at least 15 characters.').max(2000),
  fit: z.enum(['Runs small', 'True to size', 'Runs large']).optional(),
});

export type ReviewState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

export async function submitReview(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const session = await getSession();
  if (!session) return { ok: false, message: 'Sign in to write a review.' };

  const parsed = schema.safeParse({
    productId: formData.get('productId'),
    rating: formData.get('rating'),
    title: formData.get('title'),
    body: formData.get('body'),
    fit: formData.get('fit') || undefined,
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: 'Check the highlighted fields.', errors };
  }

  const [purchased] = await db
    .select({ id: orderItem.id })
    .from(orderItem)
    .innerJoin(order, eq(order.id, orderItem.orderId))
    .where(and(eq(order.userId, session.user.id), eq(orderItem.productId, parsed.data.productId), eq(order.status, 'delivered')))
    .limit(1);

  const inserted = await db
    .insert(review)
    .values({ ...parsed.data, userId: session.user.id, verifiedPurchase: Boolean(purchased) })
    .onConflictDoNothing()
    .returning({ id: review.id });

  if (!inserted.length) return { ok: false, message: 'You’ve already reviewed this item.' };
  return { ok: true, message: 'Thanks! Your review will appear once our team has checked it, usually within a day.' };
}
