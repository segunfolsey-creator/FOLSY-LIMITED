import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/auth/auth-shell';
import { RegisterForm } from '@/components/auth/auth-forms';
import { safeNext } from '@/lib/safe-next';
import { features } from '@/lib/config';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Create an account', robots: { index: false } };

export default async function RegisterPage(props: PageProps<'/register'>) {
  const sp = await props.searchParams;
  const next = typeof sp.next === 'string' ? sp.next : undefined;
  if (await getSession()) redirect(safeNext(next));
  return (
    <AuthShell title="Create an account" intro="Use code WELCOME10 for 10% off your first order over ₦15,000.">
      <RegisterForm next={next} google={features.google} />
    </AuthShell>
  );
}
