'use server';

import { z } from 'zod';
import { db } from '@/db';
import { newsletterSubscriber } from '@/db/schema';

export async function subscribe(_prev: unknown, formData: FormData) {
  const parsed = z.email().safeParse(String(formData.get('email') ?? '').trim().toLowerCase());
  if (!parsed.success) return { ok: false, message: 'Enter a valid email address.' };
  await db.insert(newsletterSubscriber).values({ email: parsed.data }).onConflictDoNothing();
  return { ok: true, message: 'You’re on the list. Watch your inbox for early access.' };
}
