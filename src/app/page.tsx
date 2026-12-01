'use client';
import { ShopProvider } from '@/context/ShopContext';
import { AppShell } from '@/components/AppShell';

export default function Home() {
  return (
    <ShopProvider>
      <AppShell />
    </ShopProvider>
  );
}
