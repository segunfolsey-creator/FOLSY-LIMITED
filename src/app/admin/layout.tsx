import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/session';
import { AdminNav } from './admin-nav';

export const metadata: Metadata = { title: { default: 'Admin', template: '%s · FOLSY Admin' }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-night text-white lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-6">
          <Link href="/admin" className="text-xl font-extrabold font-wide">FOLSY</Link>
          <p className="text-xs text-white/60 lg:mt-1">Store admin</p>
        </div>
        <AdminNav />
        <div className="hidden px-5 py-6 text-xs text-white/60 lg:absolute lg:bottom-0 lg:block">
          <p className="truncate font-medium text-white/90">{admin.name}</p>
          <p className="truncate">{admin.email}</p>
          <Link href="/" className="mt-2 inline-block text-white hover:underline">View store</Link>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}
