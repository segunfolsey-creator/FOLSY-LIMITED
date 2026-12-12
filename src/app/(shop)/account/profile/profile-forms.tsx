'use client';

import { useRouter } from 'next/navigation';
import { useActionState, useState } from 'react';
import { changePassword, updateProfile } from '@/app/actions/account';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/sheet';
import { authClient } from '@/lib/auth-client';

export function ProfileForms({ user, hasPassword, google }: { user: { name: string; email: string; phone: string }; hasPassword: boolean; google: boolean }) {
  const [profile, profileAction, profilePending] = useActionState(updateProfile, null);
  const [pw, pwAction, pwPending] = useActionState(changePassword, null);
  const [deleting, setDeleting] = useState(false);
  const card = 'rounded-sm border border-line p-6';
  return (
    <div className="space-y-6">
      <section className={card} aria-labelledby="pf-h">
        <h2 id="pf-h" className="text-lg font-bold">Profile</h2>
        <form action={profileAction} className="mt-5 grid max-w-xl gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="pf-email">Email</label>
            <input id="pf-email" value={user.email} disabled className="field" />
          </div>
          <div>
            <label className="label" htmlFor="pf-name">Name</label>
            <input id="pf-name" name="name" defaultValue={user.name} className="field" autoComplete="name" aria-invalid={Boolean(profile?.errors?.name)} />
            {profile?.errors?.name && <p className="mt-1 text-sm text-sale">{profile.errors.name}</p>}
          </div>
          <div>
            <label className="label" htmlFor="pf-phone">Phone</label>
            <input id="pf-phone" name="phone" defaultValue={user.phone} className="field" autoComplete="tel" inputMode="tel" aria-invalid={Boolean(profile?.errors?.phone)} />
            {profile?.errors?.phone && <p className="mt-1 text-sm text-sale">{profile.errors.phone}</p>}
          </div>
          <div className="flex items-center gap-4 sm:col-span-2">
            <Button type="submit" loading={profilePending}>Save profile</Button>
            {profile?.ok && <p className="text-sm text-ok" role="status">{profile.message}</p>}
          </div>
        </form>
      </section>

      <section className={card} aria-labelledby="pw-h">
        <h2 id="pw-h" className="text-lg font-bold">Password</h2>
        {hasPassword ? (
          <form action={pwAction} className="mt-5 grid max-w-xl gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="pw-cur">Current password</label>
              <input id="pw-cur" name="currentPassword" type="password" autoComplete="current-password" className="field" aria-invalid={Boolean(pw?.errors?.currentPassword)} />
              {pw?.errors?.currentPassword && <p className="mt-1 text-sm text-sale">{pw.errors.currentPassword}</p>}
            </div>
            <div>
              <label className="label" htmlFor="pw-new">New password</label>
              <input id="pw-new" name="newPassword" type="password" autoComplete="new-password" minLength={8} className="field" aria-invalid={Boolean(pw?.errors?.newPassword)} />
              {pw?.errors?.newPassword && <p className="mt-1 text-sm text-sale">{pw.errors.newPassword}</p>}
            </div>
            <div className="flex items-center gap-4 sm:col-span-2">
              <Button type="submit" variant="outline" loading={pwPending}>Change password</Button>
              {pw?.ok && <p className="text-sm text-ok" role="status">{pw.message}</p>}
            </div>
          </form>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">You sign in with Google, so there’s no FOLSEY password to manage.</p>
        )}
        {google && hasPassword && <p className="mt-4 text-sm text-ink-soft">Google sign-in is also linked to this account.</p>}
      </section>

      <section className={card} aria-labelledby="del-h">
        <h2 id="del-h" className="text-lg font-bold">Delete account</h2>
        <p className="mt-2 max-w-prose text-sm text-ink-soft">
          This removes your profile, addresses, wishlist and saved bag. Past orders are kept for our tax records but no longer linked to you.
        </p>
        <Button variant="outline" className="mt-4 border-sale text-sale hover:bg-sale hover:text-white" onClick={() => setDeleting(true)}>
          Delete my account
        </Button>
      </section>
      <Modal open={deleting} onOpenChange={setDeleting} title="Delete your account?">
        <DeleteAccount hasPassword={hasPassword} />
      </Modal>
    </div>
  );
}

function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        const password = hasPassword ? String(new FormData(e.currentTarget).get('password')) : undefined;
        const { error } = await authClient.deleteUser(password ? { password } : {});
        setPending(false);
        if (error) return setError(hasPassword ? 'That password is incorrect.' : 'For security, sign out and sign in again, then retry.');
        router.push('/');
        router.refresh();
      }}
    >
      <p className="text-sm text-ink-soft">This can’t be undone.</p>
      {hasPassword && (
        <div>
          <label className="label" htmlFor="del-pw">Enter your password to confirm</label>
          <input id="del-pw" name="password" type="password" required autoComplete="current-password" className="field" />
        </div>
      )}
      {error && <p className="text-sm text-sale" role="alert">{error}</p>}
      <Button type="submit" variant="danger" loading={pending}>Delete account permanently</Button>
    </form>
  );
}
