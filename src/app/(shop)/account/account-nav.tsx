'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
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
  const [signingOut, setSigningOut] = useState(false);
  return (
    <nav aria-label="Account">
      <ul className="scrollbar-none -mx-4 flex flex-wrap gap-1 px-4 lg:mx-0 lg:flex-col lg:px-0">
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
              setSigningOut(true);
              try {
                await authClient.signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      window.location.href = '/';
                    },
                  },
                });
              } catch (error) {
                console.error('Sign out failed:', error);
                window.location.href = '/';
              }
            }}
            disabled={signingOut}
            className="block w-full rounded-sm px-3 py-2 text-left text-sm font-medium whitespace-nowrap text-ink-soft hover:bg-mist disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {signingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </li>
      </ul>
    </nav>
  );
}
