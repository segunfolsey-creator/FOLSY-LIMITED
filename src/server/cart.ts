import 'server-only';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { cart, cartItem, coupon, product, productVariant, wishlistItem, type Coupon } from '@/db/schema';
import { getSession, getVisitorId } from '@/lib/session';

export type CartLine = {
  id: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string | null;
  size: string;
  color: string;
  unitPrice: number;
  compareAtPrice: number | null;
  quantity: number;
  stock: number;
  savedForLater: boolean;
};

export type CartView = {
  id: string | null;
  items: CartLine[];
  saved: CartLine[];
  count: number;
  subtotal: number;
  coupon: { code: string; description: string | null; discount: number; freeShipping: boolean } | null;
  couponError: string | null;
};

export const EMPTY_CART: CartView = { id: null, items: [], saved: [], count: 0, subtotal: 0, coupon: null, couponError: null };

/** Evaluates a coupon against a subtotal. */
export function evaluateCoupon(c: Coupon | undefined, subtotal: number) {
  if (!c || !c.active) return { ok: false as const, error: 'This code isn’t valid.' };
  const now = new Date();
  if (c.startsAt && c.startsAt > now) return { ok: false as const, error: 'This code isn’t active yet.' };
  if (c.endsAt && c.endsAt < now) return { ok: false as const, error: 'This code has expired.' };
  if (c.maxRedemptions != null && c.redemptions >= c.maxRedemptions)
    return { ok: false as const, error: 'This code has been fully redeemed.' };
  if (subtotal < c.minSubtotal)
    return {
      ok: false as const,
      error: `Spend ₦${c.minSubtotal.toLocaleString('en-NG')} or more to use ${c.code}.`,
    };
  const discount =
    c.type === 'percent' ? Math.round((subtotal * Math.min(c.value, 100)) / 100) : c.type === 'fixed' ? Math.min(c.value, subtotal) : 0;
  return { ok: true as const, discount, freeShipping: c.type === 'free_shipping' };
}

/** Finds the current owner's cart, merging a guest cart into the user's cart after sign-in. */
async function resolveCartId(create: boolean): Promise<string | null> {
  const session = await getSession();
  const visitorId = await getVisitorId();

  if (session) {
    const userId = session.user.id;
    let [userCart] = await db.select({ id: cart.id }).from(cart).where(eq(cart.userId, userId));
    if (visitorId) {
      const [guestCart] = await db.select().from(cart).where(eq(cart.visitorId, visitorId));
      if (guestCart) {
        if (!userCart) {
          await db.update(cart).set({ userId, visitorId: null }).where(eq(cart.id, guestCart.id));
          userCart = { id: guestCart.id };
        } else {
          const guestItems = await db.select().from(cartItem).where(eq(cartItem.cartId, guestCart.id));
          for (const it of guestItems) {
            await db
              .insert(cartItem)
              .values({ cartId: userCart.id, variantId: it.variantId, quantity: it.quantity, savedForLater: it.savedForLater })
              .onConflictDoUpdate({
                target: [cartItem.cartId, cartItem.variantId],
                set: { quantity: sql`GREATEST(${cartItem.quantity}, excluded.quantity)` },
              });
          }
          await db.delete(cart).where(eq(cart.id, guestCart.id));
        }
      }
      await mergeGuestWishlist(userId, visitorId);
    }
    if (!userCart && create) {
      [userCart] = await db.insert(cart).values({ userId }).returning({ id: cart.id });
    }
    return userCart?.id ?? null;
  }

  const vid = create ? await getVisitorId(true) : visitorId;
  if (!vid) return null;
  let [guestCart] = await db.select({ id: cart.id }).from(cart).where(eq(cart.visitorId, vid));
  if (!guestCart && create) [guestCart] = await db.insert(cart).values({ visitorId: vid }).returning({ id: cart.id });
  return guestCart?.id ?? null;
}

async function mergeGuestWishlist(userId: string, visitorId: string) {
  const guest = await db.select().from(wishlistItem).where(eq(wishlistItem.visitorId, visitorId));
  for (const w of guest) {
    await db.insert(wishlistItem).values({ userId, productId: w.productId }).onConflictDoNothing();
  }
  if (guest.length) await db.delete(wishlistItem).where(eq(wishlistItem.visitorId, visitorId));
}

export async function getCartId(create = false) {
  return resolveCartId(create);
}

export async function getCartView(): Promise<CartView> {
  const cartId = await resolveCartId(false);
  if (!cartId) return EMPTY_CART;
  return buildCartView(cartId);
}

export async function buildCartView(cartId: string): Promise<CartView> {
  const [c] = await db.select().from(cart).where(eq(cart.id, cartId));
  if (!c) return EMPTY_CART;
  const rows = await db
    .select({
      id: cartItem.id,
      variantId: cartItem.variantId,
      quantity: cartItem.quantity,
      savedForLater: cartItem.savedForLater,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: sql<string | null>`${product.images}->0->>'url'`,
      size: productVariant.size,
      color: productVariant.color,
      stock: productVariant.stock,
      unitPrice: product.price,
      compareAtPrice: sql<number | null>`CASE WHEN ${product.saleEndsAt} IS NOT NULL AND ${product.saleEndsAt} <= now() THEN NULL ELSE ${product.compareAtPrice} END`,
      status: product.status,
    })
    .from(cartItem)
    .innerJoin(productVariant, eq(productVariant.id, cartItem.variantId))
    .innerJoin(product, eq(product.id, productVariant.productId))
    .where(eq(cartItem.cartId, cartId))
    .orderBy(cartItem.createdAt);

  const lines = rows.filter((r) => r.status === 'active').map(({ status, ...r }) => (void status, r));
  const items = lines.filter((l) => !l.savedForLater);
  const saved = lines.filter((l) => l.savedForLater);
  const subtotal = items.reduce((sum, l) => sum + l.unitPrice * Math.min(l.quantity, Math.max(l.stock, 0)), 0);
  const count = items.reduce((n, l) => n + l.quantity, 0);

  let couponView: CartView['coupon'] = null;
  let couponError: string | null = null;
  if (c.couponCode) {
    const [cp] = await db.select().from(coupon).where(eq(coupon.code, c.couponCode));
    const res = evaluateCoupon(cp, subtotal);
    if (res.ok) couponView = { code: cp.code, description: cp.description, discount: res.discount, freeShipping: res.freeShipping };
    else couponError = res.error;
  }

  return { id: c.id, items, saved, count, subtotal, coupon: couponView, couponError };
}

export async function getWishlistIds(): Promise<string[]> {
  const session = await getSession();
  const visitorId = await getVisitorId();
  if (session) {
    if (visitorId) await mergeGuestWishlist(session.user.id, visitorId);
    const rows = await db.select({ id: wishlistItem.productId }).from(wishlistItem).where(eq(wishlistItem.userId, session.user.id));
    return rows.map((r) => r.id);
  }
  if (!visitorId) return [];
  const rows = await db.select({ id: wishlistItem.productId }).from(wishlistItem).where(eq(wishlistItem.visitorId, visitorId));
  return rows.map((r) => r.id);
}

export async function wishlistOwner(create: boolean) {
  const session = await getSession();
  if (session) return { userId: session.user.id, visitorId: null };
  const vid = create ? await getVisitorId(true) : await getVisitorId();
  return vid ? { userId: null, visitorId: vid } : null;
}

export function ownerCondition(owner: { userId: string | null; visitorId: string | null }) {
  return owner.userId ? eq(wishlistItem.userId, owner.userId) : eq(wishlistItem.visitorId, owner.visitorId!);
}
