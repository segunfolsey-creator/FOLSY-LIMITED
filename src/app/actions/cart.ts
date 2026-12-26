'use server';

import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { analyticsEvent, cart, cartItem, coupon, productVariant, stockAlert, wishlistItem } from '@/db/schema';
import { buildCartView, EMPTY_CART, evaluateCoupon, getCartId, getWishlistIds, ownerCondition, wishlistOwner, type CartView } from '@/server/cart';
import { getSession } from '@/lib/session';

type Result = { ok: true; cart: CartView; message?: string } | { ok: false; cart: CartView; error: string };

async function current(): Promise<CartView> {
  const id = await getCartId(false);
  return id ? buildCartView(id) : EMPTY_CART;
}

const addSchema = z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(10) });

export async function addToCart(input: { variantId: string; quantity?: number }): Promise<Result> {
  const parsed = addSchema.safeParse({ quantity: 1, ...input });
  if (!parsed.success) return { ok: false, cart: await current(), error: 'Choose a size first.' };
  const { variantId, quantity } = parsed.data;

  const [variant] = await db.select().from(productVariant).where(eq(productVariant.id, variantId));
  if (!variant) return { ok: false, cart: await current(), error: 'This item is no longer available.' };
  if (variant.stock <= 0) return { ok: false, cart: await current(), error: `${variant.size} is sold out.` };

  const cartId = (await getCartId(true))!;
  const [existing] = await db
    .select()
    .from(cartItem)
    .where(and(eq(cartItem.cartId, cartId), eq(cartItem.variantId, variantId)));
  const nextQty = Math.min((existing && !existing.savedForLater ? existing.quantity : 0) + quantity, variant.stock, 10);

  await db
    .insert(cartItem)
    .values({ cartId, variantId, quantity: nextQty })
    .onConflictDoUpdate({ target: [cartItem.cartId, cartItem.variantId], set: { quantity: nextQty, savedForLater: false } });

  // Fire-and-forget analytics
  try {
    const session = await getSession();
    await db.insert(analyticsEvent).values({
      eventType: 'add_to_cart',
      productId: variant.productId,
      userId: session?.user.id ?? null,
      sessionId: crypto.randomUUID(),
    });
  } catch { /* analytics must not affect cart response */ }

  const view = await buildCartView(cartId);
  const capped = existing && nextQty < existing.quantity + quantity;
  return { ok: true, cart: view, message: capped ? `Only ${variant.stock} left — we’ve added what we have.` : undefined };
}

export async function updateCartItem(input: { itemId: string; quantity: number }): Promise<Result> {
  const cartId = await getCartId(false);
  if (!cartId) return { ok: false, cart: EMPTY_CART, error: 'Your bag is empty.' };
  const qty = Math.max(0, Math.min(10, Math.floor(input.quantity)));
  if (qty === 0) {
    await db.delete(cartItem).where(and(eq(cartItem.id, input.itemId), eq(cartItem.cartId, cartId)));
  } else {
    const [row] = await db
      .select({ stock: productVariant.stock })
      .from(cartItem)
      .innerJoin(productVariant, eq(productVariant.id, cartItem.variantId))
      .where(and(eq(cartItem.id, input.itemId), eq(cartItem.cartId, cartId)));
    if (!row) return { ok: false, cart: await buildCartView(cartId), error: 'That item isn’t in your bag.' };
    await db
      .update(cartItem)
      .set({ quantity: Math.min(qty, row.stock) })
      .where(and(eq(cartItem.id, input.itemId), eq(cartItem.cartId, cartId)));
    if (qty > row.stock) return { ok: true, cart: await buildCartView(cartId), message: `Only ${row.stock} in stock.` };
  }
  return { ok: true, cart: await buildCartView(cartId) };
}

export async function removeCartItem(itemId: string): Promise<Result> {
  return updateCartItem({ itemId, quantity: 0 });
}

export async function setSavedForLater(input: { itemId: string; saved: boolean }): Promise<Result> {
  const cartId = await getCartId(false);
  if (!cartId) return { ok: false, cart: EMPTY_CART, error: 'Your bag is empty.' };
  await db
    .update(cartItem)
    .set({ savedForLater: input.saved })
    .where(and(eq(cartItem.id, input.itemId), eq(cartItem.cartId, cartId)));
  return { ok: true, cart: await buildCartView(cartId) };
}

export async function applyCoupon(code: string): Promise<Result> {
  const cartId = await getCartId(false);
  if (!cartId) return { ok: false, cart: EMPTY_CART, error: 'Add something to your bag first.' };
  const normalized = code.trim().toUpperCase().slice(0, 40);
  const [cp] = await db.select().from(coupon).where(eq(coupon.code, normalized));
  const view = await buildCartView(cartId);
  const res = evaluateCoupon(cp, view.subtotal);
  if (!res.ok) return { ok: false, cart: view, error: res.error };
  await db.update(cart).set({ couponCode: normalized }).where(eq(cart.id, cartId));
  return { ok: true, cart: await buildCartView(cartId), message: `${normalized} applied` };
}

export async function removeCoupon(): Promise<Result> {
  const cartId = await getCartId(false);
  if (!cartId) return { ok: true, cart: EMPTY_CART };
  await db.update(cart).set({ couponCode: null }).where(eq(cart.id, cartId));
  return { ok: true, cart: await buildCartView(cartId) };
}

export async function refreshCart(): Promise<CartView> {
  return current();
}

/* ───────────────────────────── Wishlist ───────────────────────────── */

export async function toggleWishlist(productId: string): Promise<{ ids: string[]; added: boolean }> {
  const owner = (await wishlistOwner(true))!;
  const [existing] = await db
    .select({ id: wishlistItem.id })
    .from(wishlistItem)
    .where(and(ownerCondition(owner), eq(wishlistItem.productId, productId)));
  if (existing) {
    await db.delete(wishlistItem).where(eq(wishlistItem.id, existing.id));
  } else {
    await db.insert(wishlistItem).values({ ...owner, productId }).onConflictDoNothing();
  }
  return { ids: await getWishlistIds(), added: !existing };
}

/* ─────────────────────────── Back-in-stock ─────────────────────────── */

const alertSchema = z.object({ email: z.email(), variantId: z.string().min(1) });

export async function requestStockAlert(input: { email: string; variantId: string }) {
  const parsed = alertSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: 'Enter a valid email address.' };
  await db
    .insert(stockAlert)
    .values({ email: parsed.data.email.toLowerCase(), variantId: parsed.data.variantId })
    .onConflictDoUpdate({ target: [stockAlert.email, stockAlert.variantId], set: { notifiedAt: sql`NULL` } });
  return { ok: true as const };
}
