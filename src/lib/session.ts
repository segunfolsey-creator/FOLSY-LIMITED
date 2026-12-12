import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from './auth';

/** Current session, de-duplicated per request. */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function getUser() {
  return (await getSession())?.user ?? null;
}

export async function requireUser(returnTo = '/account') {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return session.user;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect('/login?next=/admin');
  if (session.user.role !== 'admin') redirect('/');
  return session.user;
}

/** Throws instead of redirecting — for server actions. */
export async function assertAdmin() {
  const session = await getSession();
  if (session?.user.role !== 'admin') throw new Error('Not authorised');
  return session.user;
}

const VISITOR_COOKIE = 'fl_vid';

/** Anonymous visitor id used for guest carts and wishlists. */
export async function getVisitorId(create: true): Promise<string>;
export async function getVisitorId(create?: false): Promise<string | null>;
export async function getVisitorId(create = false) {
  const jar = await cookies();
  const existing = jar.get(VISITOR_COOKIE)?.value;
  if (existing || !create) return existing ?? null;
  const id = crypto.randomUUID();
  jar.set(VISITOR_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });
  return id;
}
