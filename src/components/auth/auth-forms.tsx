'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { safeNext } from '@/lib/safe-next';

function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  return (
    <div>
      <Button
        variant="outline"
        size="lg"
        className="w-full border-line hover:border-ink hover:bg-paper hover:text-ink"
        loading={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            await authClient.signIn.social({ 
              provider: 'google', 
              callbackURL: next, 
              errorCallbackURL: '/login?error=google' 
            });
          } catch (err) {
            setBusy(false);
            setError('Google sign-in blocked by your network. Try email/password below or contact your IT department.');
          }
        }}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
        </svg>
        Continue with Google
      </Button>
      {error && (
        <p className="mt-2 text-sm text-sale" role="alert">
          <strong>Network restriction:</strong> {error}
        </p>
      )}
    </div>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs text-ink-faint">
      <span className="h-px flex-1 bg-line" /> or use your email <span className="h-px flex-1 bg-line" />
    </div>
  );
}

function PasswordInput({ id, autoComplete, invalid }: { id: string; autoComplete: string; invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} name="password" type={show ? 'text' : 'password'} required minLength={8} autoComplete={autoComplete} className="field pr-12" aria-invalid={invalid} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-soft hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
      </button>
    </div>
  );
}

export function LoginForm({ next: rawNext, google, initialError }: { next?: string; google: boolean; initialError?: string }) {
  const router = useRouter();
  const next = safeNext(rawNext);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [pending, setPending] = useState(false);

  return (
    <div>
      {google && (
        <>
          <GoogleButton next={next} />
          <Divider />
        </>
      )}
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setPending(true);
          setError(null);
          const { error } = await authClient.signIn.email({
            email: String(fd.get('email')),
            password: String(fd.get('password')),
            rememberMe: fd.get('remember') === 'on',
          });
          setPending(false);
          if (error) {
            setError(error.status === 429 ? 'Too many attempts. Wait a minute and try again.' : 'That email and password don’t match. Check them and try again.');
            return;
          }
          router.push(next);
          router.refresh();
        }}
      >
        <div>
          <label htmlFor="li-email" className="label">Email</label>
          <input id="li-email" name="email" type="email" required autoComplete="email" className="field" aria-invalid={Boolean(error)} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="li-password" className="text-sm font-medium">Password</label>
            <Link href="/forgot-password" className="text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline">Forgot password?</Link>
          </div>
          <PasswordInput id="li-password" autoComplete="current-password" invalid={Boolean(error)} />
        </div>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="remember" defaultChecked className="size-4 accent-[var(--color-adire)]" /> Keep me signed in
        </label>
        {error && <p className="rounded-xs bg-sale/10 p-3 text-sm text-sale" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={pending}>Sign in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        New to FOLSY? <Link href={`/register?next=${encodeURIComponent(next)}`} className="link font-semibold text-ink">Create an account</Link>
      </p>
    </div>
  );
}

export function RegisterForm({ next: rawNext, google }: { next?: string; google: boolean }) {
  const router = useRouter();
  const next = safeNext(rawNext);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div>
      {google && (
        <>
          <GoogleButton next={next} />
          <Divider />
        </>
      )}
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const password = String(fd.get('password'));
          if (password.length < 8) return setError('Use at least 8 characters for your password.');
          setPending(true);
          setError(null);
          const { error } = await authClient.signUp.email({
            name: String(fd.get('name')).trim(),
            email: String(fd.get('email')).trim(),
            password,
          });
          setPending(false);
          if (error) {
            setError(
              error.code === 'USER_ALREADY_EXISTS' || error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'
                ? 'An account with this email already exists. Sign in instead, or reset your password.'
                : error.status === 429
                  ? 'Too many attempts. Wait a minute and try again.'
                  : (error.message ?? 'We couldn’t create your account. Try again.'),
            );
            return;
          }
          router.push(next);
          router.refresh();
        }}
      >
        <div>
          <label htmlFor="rg-name" className="label">Full name</label>
          <input id="rg-name" name="name" required minLength={2} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="rg-email" className="label">Email</label>
          <input id="rg-email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
        <div>
          <label htmlFor="rg-password" className="label">Password</label>
          <PasswordInput id="rg-password" autoComplete="new-password" />
          <p className="mt-1.5 text-xs text-ink-soft">At least 8 characters.</p>
        </div>
        {error && <p className="rounded-xs bg-sale/10 p-3 text-sm text-sale" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={pending}>Create account</Button>
        <p className="text-xs text-ink-soft">
          By creating an account you agree to our <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.
        </p>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="link font-semibold text-ink">Sign in</Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  if (sent)
    return (
      <p className="rounded-xs bg-ok-wash p-4 text-sm text-ok" role="status">
        If an account exists for that email, a reset link is on its way. It expires in 1 hour — check your spam folder too.
      </p>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        await authClient.requestPasswordReset({ email: String(new FormData(e.currentTarget).get('email')), redirectTo: '/reset-password' });
        setPending(false);
        setSent(true);
      }}
    >
      <div>
        <label htmlFor="fp-email" className="label">Email</label>
        <input id="fp-email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <Button type="submit" size="lg" className="w-full" loading={pending}>Send reset link</Button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const password = String(new FormData(e.currentTarget).get('password'));
        if (password.length < 8) return setError('Use at least 8 characters.');
        setPending(true);
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        setPending(false);
        if (error) return setError('This reset link has expired or was already used. Request a new one.');
        router.push('/login?reset=1');
      }}
    >
      <div>
        <label htmlFor="rp-password" className="label">New password</label>
        <PasswordInput id="rp-password" autoComplete="new-password" invalid={Boolean(error)} />
      </div>
      {error && (
        <p className="text-sm text-sale" role="alert">
          {error} <Link href="/forgot-password" className="underline">Request a new link</Link>
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" loading={pending}>Save new password</Button>
    </form>
  );
}
