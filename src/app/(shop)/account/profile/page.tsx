import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { account } from '@/db/schema';
import { requireUser } from '@/lib/session';
import { ProfileForms } from './profile-forms';

export const metadata: Metadata = { title: 'Profile & security', robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser('/account/profile');
  const accounts = await db.select({ providerId: account.providerId }).from(account).where(eq(account.userId, user.id));
  return (
    <ProfileForms
      user={{ name: user.name, email: user.email, phone: user.phone ?? '' }}
      hasPassword={accounts.some((a) => a.providerId === 'credential')}
      google={accounts.some((a) => a.providerId === 'google')}
    />
  );
}
