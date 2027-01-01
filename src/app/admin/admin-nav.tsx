'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BarChart2, LayoutDashboard, LogOut, MessageSquareText, Package, Shield, ShoppingCart, TicketPercent, TrendingUp, Users, Truck, Store, PackageCheck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/format';
import { signOutAction } from '@/server/auth-actions';

const items = [
  ['/admin', 'Overview', LayoutDashboard],
  ['/admin/orders', 'Orders', ShoppingCart],
  ['/admin/deliveries', 'Deliveries', PackageCheck],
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
                title={label}
                className={cn(
                  'flex items-center justify-center gap-3 rounded-sm px-2 py-2 text-xs font-medium lg:justify-start lg:px-3 lg:text-sm',
                  active ? 'bg-white/10 font-semibold text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
                )}
              >
                <Icon className="size-5 flex-shrink-0 lg:size-4" />
                <span className="hidden lg:inline whitespace-nowrap">{label}</span>
              </Link>
            </li>
          );
        })}
        <li className="lg:hidden">
          <Link
            href="/"
            title="View store"
            className="flex items-center justify-center gap-3 rounded-sm px-2 py-2 text-xs font-medium text-white/70 hover:bg-white/5 hover:text-white"
          >
            <Store className="size-5 flex-shrink-0" />
          </Link>
        </li>
        <li className="lg:mt-4 lg:border-t lg:border-white/10 lg:pt-4">
          <button
            onClick={async (e) => {
              e.preventDefault();
              setSigningOut(true);
              await signOutAction();
            }}
            disabled={signingOut}
            title="Sign out"
            className="flex w-full items-center justify-center gap-3 rounded-sm px-2 py-2 text-xs font-medium text-white/70 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed lg:justify-start lg:px-3 lg:text-sm"
          >
            <LogOut className="size-5 flex-shrink-0 lg:size-4" />
            <span className="hidden lg:inline whitespace-nowrap">{signingOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
