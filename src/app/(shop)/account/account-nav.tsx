'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/format';

const links = [
  ['/account', 'Overview'],
  ['/account/orders', 'Orders'],
  ['/wishlist', 'Wishlist'],
  ['/account/addresses', 'Addresses'],
  ['/account/profile', 'Profile & security'],
] as const;

export function AccountNav({ admin }: { admin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <nav aria-label="Account">
      <ul className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className={cn('block rounded-sm px-3 py-2 text-sm font-medium whitespace-nowrap', pathname === href ? 'bg-ink text-paper' : 'hover:bg-mist')}
            >
              {label}
            </Link>
          </li>
        ))}
        {admin && (
          <li>
            <Link href="/admin" className="block rounded-sm px-3 py-2 text-sm font-medium whitespace-nowrap text-adire hover:bg-mist">Store admin</Link>
          </li>
        )}
        <li>
          <button
            onClick={async () => {
              await authClient.signOut();
              router.push('/');
              router.refresh();
            }}
            className="block w-full rounded-sm px-3 py-2 text-left text-sm font-medium whitespace-nowrap text-ink-soft hover:bg-mist"
          >
            Sign out
          </button>
        </li>
      </ul>
    </nav>
  );
}
