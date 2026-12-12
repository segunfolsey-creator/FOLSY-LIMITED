'use client';

import { createContext, useCallback, useContext, useMemo, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { readStoredList, useStoredList, writeStoredList } from '@/lib/use-stored-list';
import {
  addToCart as addAction,
  applyCoupon as applyCouponAction,
  removeCoupon as removeCouponAction,
  setSavedForLater as saveAction,
  toggleWishlist as wishlistAction,
  updateCartItem as updateAction,
} from '@/app/actions/cart';
import type { CartView } from '@/server/cart';

type ShopState = {
  cart: CartView;
  pending: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (variantId: string, quantity?: number, opts?: { openCart?: boolean }) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => void;
  saveForLater: (itemId: string, saved: boolean) => void;
  applyCoupon: (code: string) => Promise<string | null>;
  removeCoupon: () => void;
  wishlist: Set<string>;
  toggleWishlist: (productId: string, name?: string) => void;
  recentlyViewed: string[];
  trackView: (productId: string) => void;
  compare: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
};

const ShopContext = createContext<ShopState | null>(null);

const RECENT_KEY = 'fl_recent';
const COMPARE_KEY = 'fl_compare';


export function ShopProvider({
  initialCart,
  initialWishlist,
  children,
}: {
  initialCart: CartView;
  initialWishlist: string[];
  children: ReactNode;
}) {
  const [cart, setCart] = useState(initialCart);
  const [wishlist, setWishlist] = useState(() => new Set(initialWishlist));
  const [cartOpen, setCartOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const recentlyViewed = useStoredList(RECENT_KEY);
  const compare = useStoredList(COMPARE_KEY);
  const router = useRouter();

  // Server navigations (e.g. after sign-in) send fresh data down: adopt it during render.
  const [seenCart, setSeenCart] = useState(initialCart);
  if (seenCart !== initialCart) {
    setSeenCart(initialCart);
    setCart(initialCart);
  }
  const [seenWishlist, setSeenWishlist] = useState(initialWishlist);
  if (seenWishlist !== initialWishlist) {
    setSeenWishlist(initialWishlist);
    setWishlist(new Set(initialWishlist));
  }

  const addToCart = useCallback(async (variantId: string, quantity = 1, opts?: { openCart?: boolean }) => {
    const res = await addAction({ variantId, quantity });
    setCart(res.cart);
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    if (res.message) toast.message(res.message);
    if (opts?.openCart !== false) setCartOpen(true);
    return true;
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    // Optimistic: reflect the change immediately, reconcile with the server result.
    setCart((c) => ({
      ...c,
      items: quantity === 0 ? c.items.filter((i) => i.id !== itemId) : c.items.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
    }));
    startTransition(async () => {
      const res = await updateAction({ itemId, quantity });
      setCart(res.cart);
      if (!res.ok) toast.error(res.error);
      else if (res.message) toast.message(res.message);
    });
  }, []);

  const saveForLater = useCallback((itemId: string, saved: boolean) => {
    startTransition(async () => {
      const res = await saveAction({ itemId, saved });
      setCart(res.cart);
      if (res.ok) toast.success(saved ? 'Saved for later' : 'Moved to bag');
    });
  }, []);

  const applyCoupon = useCallback(async (code: string) => {
    const res = await applyCouponAction(code);
    setCart(res.cart);
    if (!res.ok) return res.error;
    toast.success(res.message ?? 'Code applied');
    return null;
  }, []);

  const removeCoupon = useCallback(() => {
    startTransition(async () => {
      const res = await removeCouponAction();
      setCart(res.cart);
    });
  }, []);

  const toggleWishlist = useCallback((productId: string, name?: string) => {
    setWishlist((w) => {
      const next = new Set(w);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
    startTransition(async () => {
      const res = await wishlistAction(productId);
      setWishlist(new Set(res.ids));
      toast.success(res.added ? `Saved${name ? ` ${name}` : ''} to your wishlist` : 'Removed from your wishlist', {
        action: res.added ? { label: 'View', onClick: () => router.push('/wishlist') } : undefined,
      });
    });
  }, [router]);

  const trackView = useCallback((productId: string) => {
    writeStoredList(RECENT_KEY, [productId, ...readStoredList(RECENT_KEY).filter((id) => id !== productId)].slice(0, 12));
  }, []);

  const toggleCompare = useCallback((productId: string) => {
    const list = readStoredList(COMPARE_KEY);
    let next: string[];
    if (list.includes(productId)) next = list.filter((id) => id !== productId);
    else if (list.length >= 4) {
      toast.error('You can compare up to 4 items. Remove one first.');
      return;
    } else next = [...list, productId];
    writeStoredList(COMPARE_KEY, next);
  }, []);

  const clearCompare = useCallback(() => {
    writeStoredList(COMPARE_KEY, []);
  }, []);

  const value = useMemo<ShopState>(
    () => ({
      cart,
      pending,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      saveForLater,
      applyCoupon,
      removeCoupon,
      wishlist,
      toggleWishlist,
      recentlyViewed,
      trackView,
      compare,
      toggleCompare,
      clearCompare,
    }),
    [cart, pending, cartOpen, addToCart, updateQuantity, saveForLater, applyCoupon, removeCoupon, wishlist, toggleWishlist, recentlyViewed, trackView, compare, toggleCompare, clearCompare],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
}
