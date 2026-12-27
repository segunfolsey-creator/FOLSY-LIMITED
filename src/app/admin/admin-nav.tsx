'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, LayoutDashboard, MessageSquareText, Package, Shield, ShoppingCart, TicketPercent, Users, Truck } from 'lucide-react';
import { cn } from '@/lib/format';

const items = [
  ['/admin', 'Overview', LayoutDashboard],
  ['/admin/orders', 'Orders', ShoppingCart],
  ['/admin/products', 'Products', Package],
  ['/admin/sourcing', 'Sourcing', Truck],
  ['/admin/customers', 'Customers', Users],
  ['/admin/coupons', 'Discounts', TicketPercent],
  ['/admin/reviews', 'Reviews', MessageSquareText],
  ['/admin/analytics', 'Analytics', BarChart2],
  ['/admin/security', 'Security', Shield],
] as const;

export function AdminNav() {
  const pathname = usePathname();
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
      </ul>
    </nav>
  );
}
