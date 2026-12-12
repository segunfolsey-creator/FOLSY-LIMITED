'use server';

import { and, eq, ne } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { z } from 'zod';
import { db } from '@/db';
import { address, user } from '@/db/schema';
import { auth } from '@/lib/auth';
import { getSession } from '@/lib/session';
import { NIGERIAN_STATES } from '@/lib/shipping';

type State = { ok: boolean; message: string; errors?: Record<string, string> } | null;

function issues(err: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const i of err.issues) errors[String(i.path[0])] ??= i.message;
  return errors;
}

const addressSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1).max(30).default('Home'),
  fullName: z.string().trim().min(2, 'Enter a full name.').max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ''))
    .refine((v) => /^(\+?234|0)[789][01]\d{8}$/.test(v), 'Enter a Nigerian mobile number.'),
  line1: z.string().trim().min(4, 'Enter a street address.').max(160),
  line2: z.string().trim().max(160).optional(),
  city: z.string().trim().min(2, 'Enter a city or area.').max(60),
  state: z.enum(NIGERIAN_STATES),
  isDefault: z.boolean(),
});

export async function saveAddress(_prev: State, formData: FormData): Promise<State> {
  const session = await getSession();
  if (!session) return { ok: false, message: 'Sign in again to continue.' };
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = addressSchema.safeParse({ ...raw, id: raw.id || undefined, line2: raw.line2 || undefined, isDefault: raw.isDefault === 'on' });
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: issues(parsed.error) };
  const { id, ...data } = parsed.data;
  const userId = session.user.id;

  await db.transaction(async (tx) => {
    const existing = await tx.select({ id: address.id }).from(address).where(eq(address.userId, userId));
    const makeDefault = data.isDefault || existing.length === 0 || (existing.length === 1 && existing[0].id === id);
    let savedId = id;
    if (id) {
      await tx.update(address).set({ ...data, line2: data.line2 ?? null, isDefault: makeDefault }).where(and(eq(address.id, id), eq(address.userId, userId)));
    } else {
      [{ id: savedId }] = await tx.insert(address).values({ ...data, line2: data.line2 ?? null, userId, isDefault: makeDefault }).returning({ id: address.id });
    }
    if (makeDefault) await tx.update(address).set({ isDefault: false }).where(and(eq(address.userId, userId), ne(address.id, savedId!)));
  });
  revalidatePath('/account/addresses');
  return { ok: true, message: 'Address saved.' };
}

export async function deleteAddress(id: string) {
  const session = await getSession();
  if (!session) return;
  await db.delete(address).where(and(eq(address.id, id), eq(address.userId, session.user.id)));
  revalidatePath('/account/addresses');
}

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((v) => (v ? v.replace(/[\s()-]/g, '') : undefined))
    .refine((v) => !v || /^(\+?234|0)[789][01]\d{8}$/.test(v), 'Enter a Nigerian mobile number.'),
});

export async function updateProfile(_prev: State, formData: FormData): Promise<State> {
  const session = await getSession();
  if (!session) return { ok: false, message: 'Sign in again to continue.' };
  const parsed = profileSchema.safeParse({ name: formData.get('name'), phone: formData.get('phone') || undefined });
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: issues(parsed.error) };
  await db.update(user).set({ name: parsed.data.name, phone: parsed.data.phone ?? null }).where(eq(user.id, session.user.id));
  revalidatePath('/account', 'layout');
  return { ok: true, message: 'Profile updated.' };
}

export async function changePassword(_prev: State, formData: FormData): Promise<State> {
  const current = String(formData.get('currentPassword') ?? '');
  const next = String(formData.get('newPassword') ?? '');
  if (next.length < 8) return { ok: false, message: 'Use at least 8 characters.', errors: { newPassword: 'Use at least 8 characters.' } };
  try {
    await auth.api.changePassword({
      body: { currentPassword: current, newPassword: next, revokeOtherSessions: true },
      headers: await headers(),
    });
    return { ok: true, message: 'Password changed. Other devices have been signed out.' };
  } catch {
    return { ok: false, message: 'Your current password is incorrect.', errors: { currentPassword: 'Your current password is incorrect.' } };
  }
}
