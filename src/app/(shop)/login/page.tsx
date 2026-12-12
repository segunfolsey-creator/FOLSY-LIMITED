import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/auth/auth-shell';
import { LoginForm } from '@/components/auth/auth-forms';
import { safeNext } from '@/lib/safe-next';
import { features } from '@/lib/config';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function LoginPage(props: PageProps<'/login'>) {
  const sp = await props.searchParams;
  const next = typeof sp.next === 'string' ? sp.next : undefined;
  if (await getSession()) redirect(safeNext(next));
  const notice = sp.reset === '1' ? 'Password updated. Sign in with your new password.' : undefined;
  return (
    <AuthShell title="Sign in" intro={notice ?? 'Track orders, check out faster and keep your wishlist on every device.'}>
      <LoginForm next={next} google={features.google} initialError={sp.error === 'google' ? 'Google sign-in didn’t complete. Try again or use your email.' : undefined} />
    </AuthShell>
  );
}
