'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BarChart2, LayoutDashboard, LogOut, MessageSquareText, Package, Shield, ShoppingCart, TicketPercent, TrendingUp, Users, Truck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/format';

const items = [
  ['/admin', 'Overview', LayoutDashboard],
  ['/admin/orders', 'Orders', ShoppingCart],
  ['/admin/products', 'Products', Package],
  ['/admin/sourcing', 'Sourcing', Truck],
  ['/admin/customers', 'Customers', Users],
  ['/admin/coupons', 'Discounts', TicketPercent],
  ['/admin/reviews', 'Reviews', MessageSquareText],
  ['/admin/sales', 'Sales', TrendingUp],
  ['/admin/analytics', 'Analytics', BarChart2],
  ['/admin/security', 'Security', Shield],
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);
  return (
    <nav aria-label="Admin">
      <ul className="scrollbar-none flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
        {items.map(([href, label, Icon]) => {
          const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn('flex items-center gap-3 rounded-sm px-3 py-2 text-sm whitespace-nowrap', active ? 'bg-white/10 font-semibold text-white' : 'text-white/70 hover:bg-white/5 hover:text-white')}
              >
                <Icon className="size-4" /> {label}
              </Link>
            </li>
          );
        })}
        <li className="lg:mt-4 lg:border-t lg:border-white/10 lg:pt-4">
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
            className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm whitespace-nowrap text-white/70 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className="size-4" /> {signingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </li>
      </ul>
    </nav>
  );
}
