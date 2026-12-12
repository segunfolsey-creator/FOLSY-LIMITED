import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '@/components/auth/auth-shell';
import { ResetPasswordForm } from '@/components/auth/auth-forms';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } };

export default async function ResetPasswordPage(props: PageProps<'/reset-password'>) {
  const sp = await props.searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';
  return (
    <AuthShell title="Choose a new password">
      {token && sp.error !== 'INVALID_TOKEN' ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-ink-soft">
          This link is invalid or has expired. <Link href="/forgot-password" className="link font-semibold text-ink">Request a new one</Link>.
        </p>
      )}
    </AuthShell>
  );
}
