import { requireUser } from '@/lib/session';
import { AccountNav } from './account-nav';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/account');
  return (
    <div className="container-x pt-6 pb-16">
      <p className="text-sm text-ink-soft">Signed in as {user.email}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold font-wide">Hi, {user.name.split(' ')[0]}</h1>
      <div className="mt-6 lg:mt-8 grid gap-6 lg:gap-10 lg:grid-cols-[220px_1fr]">
        <AccountNav admin={user.role === 'admin'} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
