'use client';

import * as Dropdown from '@radix-ui/react-dropdown-menu';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Heart, Menu, Moon, Package, Search, ShieldCheck, ShoppingBag, Sun, User, LogOut } from 'lucide-react';
import { useShop } from '@/components/shop-provider';
import { Sheet } from '@/components/ui/sheet';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/format';
import { SearchDialog } from './search-dialog';

type NavUser = { name: string; email: string; role: string } | null;
type NavCategory = { slug: string; name: string };

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('text-[1.45rem] leading-none font-extrabold font-wide tracking-tight', className)} aria-label="FOLSY home">
      FOLSY
    </Link>
  );
}

export function Header({ user, categories }: { user: NavUser; categories: NavCategory[] }) {
  const { cart, wishlist, setCartOpen } = useShop();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // "/" or Ctrl/⌘+K opens search from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close the mobile menu when the route changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  const nav = [
    { href: '/shop?sort=newest', label: 'New in' },
    ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
    { href: '/services', label: 'Services' },
  ];

  return (
    <>
      <div className="bg-night text-xs text-white/80">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <p className="truncate">
            <span className="text-danfo">Free delivery</span> on orders over ₦50,000. Pay on delivery anywhere in Nigeria.
          </p>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <Link href="/track" className="hover:text-white">Track an order</Link>
            <Link href="/help" className="hover:text-white">Help & returns</Link>
            <ThemeToggle />
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
        <div className="container-x flex h-16 items-center gap-3 md:gap-6">
          <button
            className="-ml-2 grid size-10 place-items-center rounded-sm hover:bg-mist lg:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-5.5" />
          </button>
          <Logo />

          <button
            onClick={() => setSearchOpen(true)}
            className="mx-auto hidden h-11 w-full max-w-xl items-center gap-3 rounded-sm border border-line bg-mist px-4 text-left text-sm text-ink-soft transition hover:border-ink-faint md:flex"
          >
            <Search className="size-4.5" aria-hidden />
            <span className="flex-1">Search dresses, sneakers, brands…</span>
            <kbd className="rounded-xs border border-line bg-paper px-1.5 py-0.5 font-sans text-2xs">Ctrl K</kbd>
          </button>

          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <button className="grid size-10 place-items-center rounded-sm hover:bg-mist md:hidden" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <Search className="size-5.5" />
            </button>
            <AccountMenu user={user} />
            <Link href="/wishlist" className="relative hidden size-10 place-items-center rounded-sm hover:bg-mist sm:grid" aria-label={`Wishlist, ${wishlist.size} items`}>
              <Heart className="size-5.5" strokeWidth={1.75} />
              {wishlist.size > 0 && <Count n={wishlist.size} />}
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative grid size-10 place-items-center rounded-sm hover:bg-mist" aria-label={`Bag, ${cart.count} items`}>
              <ShoppingBag className="size-5.5" strokeWidth={1.75} />
              {cart.count > 0 && <Count n={cart.count} key={cart.count} />}
            </button>
          </div>
        </div>

        <nav aria-label="Departments" className="hidden border-t border-line lg:block">
          <ul className="container-x flex h-11 items-center gap-7 text-sm font-medium">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={cn('relative py-3 transition-colors hover:text-adire', pathname === n.href.split('?')[0] && n.href !== '/shop?sort=newest' && 'text-adire')}
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="ml-auto">
              <Link href="/sale" className="rounded-xs bg-danfo px-2.5 py-1 font-bold text-night">
                Sale
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen} title={<Logo />} side="left">
        <nav aria-label="Mobile" className="flex flex-col">
          <Link href="/sale" className="mx-5 mt-5 flex items-center justify-between rounded-sm bg-danfo px-4 py-3 font-bold text-night">
            Sale <span className="text-sm font-medium">Up to 25% off</span>
          </Link>
          <ul className="mt-3 divide-y divide-line">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block px-5 py-4 text-lg font-semibold font-semiwide">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 space-y-1 border-t border-line px-5 py-5 text-sm">
            <li><Link href="/wishlist" className="block py-2">Wishlist ({wishlist.size})</Link></li>
            <li><Link href="/track" className="block py-2">Track an order</Link></li>
            <li><Link href="/help" className="block py-2">Help & returns</Link></li>
            <li><Link href={user ? '/account' : '/login'} className="block py-2">{user ? 'My account' : 'Sign in or create account'}</Link></li>
            <li className="pt-2"><ThemeToggle withLabel /></li>
          </ul>
        </nav>
      </Sheet>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

function Count({ n }: { n: number }) {
  return (
    <span className="absolute top-0.5 right-0.5 grid h-4.5 min-w-4.5 animate-pop place-items-center rounded-full bg-adire px-1 text-2xs font-bold text-white tabular dark:text-night">
      {n > 99 ? '99+' : n}
    </span>
  );
}

function AccountMenu({ user }: { user: NavUser }) {
  const router = useRouter();
  if (!user) {
    return (
      <Link href="/login" className="grid size-10 place-items-center rounded-sm hover:bg-mist" aria-label="Sign in">
        <User className="size-5.5" strokeWidth={1.75} />
      </Link>
    );
  }
  const item = 'flex items-center gap-2.5 rounded-xs px-3 py-2.5 text-sm outline-none data-[highlighted]:bg-mist cursor-pointer';
  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger className="grid size-10 place-items-center rounded-sm hover:bg-mist" aria-label="Account menu">
        <span className="grid size-7 place-items-center rounded-full bg-adire text-xs font-bold text-white dark:text-night">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="end" sideOffset={6} className="z-50 min-w-56 rounded-sm border border-line bg-paper p-1.5 shadow-pop data-[state=open]:animate-fade-in">
          <div className="px-3 py-2">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-ink-soft">{user.email}</p>
          </div>
          <Dropdown.Separator className="my-1 h-px bg-line" />
          <Dropdown.Item className={item} onSelect={() => router.push('/account')}>
            <User className="size-4" /> My account
          </Dropdown.Item>
          <Dropdown.Item className={item} onSelect={() => router.push('/account/orders')}>
            <Package className="size-4" /> Orders
          </Dropdown.Item>
          <Dropdown.Item className={item} onSelect={() => router.push('/wishlist')}>
            <Heart className="size-4" /> Wishlist
          </Dropdown.Item>
          {user.role === 'admin' && (
            <Dropdown.Item className={item} onSelect={() => router.push('/admin')}>
              <ShieldCheck className="size-4" /> Store admin
            </Dropdown.Item>
          )}
          <Dropdown.Separator className="my-1 h-px bg-line" />
          <Dropdown.Item
            className={item}
            onSelect={async () => {
              await authClient.signOut();
              router.push('/');
              router.refresh();
            }}
          >
            <LogOut className="size-4" /> Sign out
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

function subscribeTheme(cb: () => void) {
  window.addEventListener('fl-theme', cb);
  return () => window.removeEventListener('fl-theme', cb);
}

export function ThemeToggle({ withLabel }: { withLabel?: boolean }) {
  const dark = useSyncExternalStore(subscribeTheme, () => document.documentElement.classList.contains('dark'), () => false);
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('fl_theme', next ? 'dark' : 'light');
    window.dispatchEvent(new Event('fl-theme'));
  };
  return (
    <button onClick={toggle} className="flex items-center gap-2 hover:text-white" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
      {withLabel && <span>{dark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
