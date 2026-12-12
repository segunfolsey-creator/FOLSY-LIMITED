import { CartDrawer } from '@/components/cart/cart-drawer';
import { CompareTray } from '@/components/product/compare-tray';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { WhatsAppButton } from '@/components/layout/whatsapp-button';
import { ShopProvider } from '@/components/shop-provider';
import { getSession } from '@/lib/session';
import { getCartView, getWishlistIds } from '@/server/cart';
import { getCategories } from '@/server/catalog';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [session, categories, cart, wishlist] = await Promise.all([getSession(), getCategories(), getCartView(), getWishlistIds()]);
  const user = session ? { name: session.user.name, email: session.user.email, role: session.user.role ?? 'customer' } : null;

  return (
    <ShopProvider initialCart={cart} initialWishlist={wishlist}>
      <Header user={user} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <CompareTray />
      <WhatsAppButton />
    </ShopProvider>
  );
}
