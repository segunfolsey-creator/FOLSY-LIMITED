'use server';

import { createHash } from 'node:crypto';
import { and, eq, inArray, isNull, notInArray, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { slugify } from '@/lib/slug';
import { coupon, couponType, product, productStatus, productVariant, review, stockAlert } from '@/db/schema';
import { features, siteConfig } from '@/lib/config';
import { backInStockEmail, sendEmail } from '@/lib/email';
import { assertAdmin } from '@/lib/session';

type Result = { ok: boolean; message: string; errors?: Record<string, string> } | null;

function issues(err: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const i of err.issues) errors[i.path.join('.')] ??= i.message;
  return errors;
}

/**
 * Simple HTML stripping for user input sanitization.
 * Removes all HTML tags and decodes common HTML entities.
 */
function stripHtml(text: string): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

/* ───────────────────────────── Products ───────────────────────────── */

const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2, 'SKU required').max(60).transform(stripHtml),
  size: z.string().trim().min(1, 'Size required').max(20).transform(stripHtml),
  color: z.string().trim().min(1, 'Colour required').max(40).transform(stripHtml),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex colour like #1C3F94'),
  stock: z.coerce.number().int().min(0).max(100000),
});

const productSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(2, 'Name required').max(120).transform(stripHtml),
    slug: z.string().trim().max(140).optional(),
    brand: z.string().trim().min(1, 'Brand required').max(60).transform(stripHtml),
    categoryId: z.string().min(1, 'Pick a category'),
    description: z.string().trim().max(4000).transform(stripHtml),
    details: z.array(z.string().trim().min(1).max(200).transform(stripHtml)).max(20),
    price: z.coerce.number().int().min(100, 'Price must be at least ₦100'),
    compareAtPrice: z.coerce.number().int().positive().nullable(),
    saleEndsAt: z.string().nullable(),
    images: z.array(z.object({ url: z.url('Use a full image URL'), alt: z.string().trim().max(200).transform(stripHtml) })).min(1, 'Add at least one image').max(12),
    tags: z.array(z.string().trim().toLowerCase().min(1).max(30).transform(stripHtml)).max(20),
    status: z.enum(productStatus.enumValues),
    featured: z.boolean(),
    variants: z.array(variantSchema).min(1, 'Add at least one size or colour'),
  })
  .refine((p) => p.compareAtPrice === null || p.compareAtPrice > p.price, { message: 'The “was” price must be higher than the price', path: ['compareAtPrice'] });

export type ProductPayload = z.input<typeof productSchema>;

export async function saveProduct(_prev: Result, formData: FormData): Promise<Result> {
  await assertAdmin();
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get('payload') ?? ''));
  } catch {
    return { ok: false, message: 'The form could not be read. Reload and try again.' };
  }
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: 'Fix the highlighted fields.', errors: issues(parsed.error) };
  const { id, variants, saleEndsAt, ...p } = parsed.data;
  const slug = slugify(p.slug || p.name);

  const [clash] = await db.select({ id: product.id }).from(product).where(eq(product.slug, slug));
  if (clash && clash.id !== id) return { ok: false, message: 'Another product already uses this URL.', errors: { slug: 'Choose a different URL slug.' } };
  const skus = variants.map((v) => v.sku);
  if (new Set(skus).size !== skus.length) return { ok: false, message: 'Each variant needs its own SKU.' };
  const skuClash = await db
    .select({ sku: productVariant.sku })
    .from(productVariant)
    .where(id ? and(inArray(productVariant.sku, skus), sql`${productVariant.productId} <> ${id}`) : inArray(productVariant.sku, skus));
  if (skuClash.length) return { ok: false, message: `SKU ${skuClash[0].sku} is already used by another product.` };

  const restocked: string[] = [];
  const productId = await db.transaction(async (tx) => {
    const values = { ...p, slug, saleEndsAt: saleEndsAt ? new Date(saleEndsAt) : null, updatedAt: new Date() };
    let pid = id;
    if (pid) {
      await tx.update(product).set(values).where(eq(product.id, pid));
    } else {
      [{ id: pid }] = await tx.insert(product).values(values).returning({ id: product.id });
    }
    const existing = await tx.select().from(productVariant).where(eq(productVariant.productId, pid!));
    const keepIds = variants.map((v) => v.id).filter((v): v is string => Boolean(v));
    // Variants still in a cart or order history are removed by cascade on cart items; order lines keep their own snapshot.
    if (existing.length) await tx.delete(productVariant).where(and(eq(productVariant.productId, pid!), keepIds.length ? notInArray(productVariant.id, keepIds) : undefined));
    for (const [i, v] of variants.entries()) {
      const before = existing.find((e) => e.id === v.id);
      if (before) {
        await tx.update(productVariant).set({ ...v, sortOrder: i }).where(eq(productVariant.id, before.id));
        if (before.stock === 0 && v.stock > 0) restocked.push(before.id);
      } else {
        const { id: _drop, ...rest } = v;
        void _drop;
        await tx.insert(productVariant).values({ ...rest, productId: pid!, sortOrder: i });
      }
    }
    return pid!;
  });

  if (restocked.length && p.status === 'active') await notifyRestock(restocked, p.name, slug);
  revalidatePath('/', 'layout');
  if (!id) redirect(`/admin/products/${productId}?created=1`);
  return { ok: true, message: 'Product saved.' };
}

async function notifyRestock(variantIds: string[], name: string, slug: string) {
  const alerts = await db
    .select({ email: stockAlert.email, variantId: stockAlert.variantId, size: productVariant.size })
    .from(stockAlert)
    .innerJoin(productVariant, eq(productVariant.id, stockAlert.variantId))
    .where(and(inArray(stockAlert.variantId, variantIds), isNull(stockAlert.notifiedAt)));
  for (const a of alerts) {
    await sendEmail(backInStockEmail(a.email, name, a.size, `${siteConfig.url}/product/${slug}`));
    await db.update(stockAlert).set({ notifiedAt: new Date() }).where(and(eq(stockAlert.email, a.email), eq(stockAlert.variantId, a.variantId)));
  }
}

export async function setProductStatus(id: string, status: (typeof productStatus.enumValues)[number]) {  await assertAdmin();
  await db.update(product).set({ status, updatedAt: new Date() }).where(eq(product.id, id));
  revalidatePath('/', 'layout');
}

export async function deleteProduct(id: string): Promise<{ ok: boolean; message: string }> {
  await assertAdmin();
  const [deleted] = await db.delete(product).where(eq(product.id, id)).returning({ id: product.id });
  if (!deleted) return { ok: false, message: 'Product not found.' };
  revalidatePath('/admin/products');
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Product deleted.' };
}

/** Signed parameters for a direct browser upload to Cloudinary (the secret never leaves the server). */
export async function cloudinarySignature() {
  await assertAdmin();
  if (!features.cloudinary) return null;
  
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'FOLSY/products';
  
  // Add security parameters
  const params = {
    timestamp: timestamp.toString(),
    folder,
    resource_type: 'image',
    allowed_formats: 'jpg,jpeg,png,webp',
    max_file_size: '5000000', // 5MB
  };
  
  // Sort params for signature generation
  const sortedParams = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('&');
  
  const signature = createHash('sha1')
    .update(`${sortedParams}${process.env.CLOUDINARY_API_SECRET}`)
    .digest('hex');
  
  return {
    ...params,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
  };
}

/* ───────────────────────────── Coupons ───────────────────────────── */

const couponSchema = z
  .object({
    id: z.string().optional(),
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,24}$/, 'Use 3–24 letters, numbers, - or _'),
    description: z.string().trim().max(160).optional(),
    type: z.enum(couponType.enumValues),
    value: z.coerce.number().int().min(0),
    minSubtotal: z.coerce.number().int().min(0),
    maxRedemptions: z.coerce.number().int().positive().optional(),
    endsAt: z.string().optional(),
    active: z.boolean(),
  })
  .refine((c) => c.type !== 'percent' || (c.value >= 1 && c.value <= 90), { message: 'Percent must be 1–90', path: ['value'] })
  .refine((c) => c.type !== 'fixed' || c.value >= 100, { message: 'Amount must be at least ₦100', path: ['value'] });

export async function saveCoupon(_prev: Result, formData: FormData): Promise<Result> {
  await assertAdmin();
  const f = Object.fromEntries(formData) as Record<string, string>;
  const parsed = couponSchema.safeParse({
    ...f,
    id: f.id || undefined,
    description: f.description || undefined,
    value: f.type === 'free_shipping' ? 0 : f.value,
    maxRedemptions: f.maxRedemptions || undefined,
    endsAt: f.endsAt || undefined,
    active: f.active === 'on',
  });
  if (!parsed.success) return { ok: false, message: 'Fix the highlighted fields.', errors: issues(parsed.error) };
  const { id, endsAt, ...c } = parsed.data;
  const values = { ...c, description: c.description ?? null, maxRedemptions: c.maxRedemptions ?? null, endsAt: endsAt ? new Date(`${endsAt}T23:59:59+01:00`) : null };
  const [clash] = await db.select({ id: coupon.id }).from(coupon).where(eq(coupon.code, c.code));
  if (clash && clash.id !== id) return { ok: false, message: 'That code already exists.', errors: { code: 'That code already exists.' } };
  if (id) await db.update(coupon).set(values).where(eq(coupon.id, id));
  else await db.insert(coupon).values(values);
  revalidatePath('/admin/coupons');
  return { ok: true, message: id ? 'Discount updated.' : 'Discount created.' };
}

export async function toggleCoupon(id: string, active: boolean) {
  await assertAdmin();
  await db.update(coupon).set({ active }).where(eq(coupon.id, id));
  revalidatePath('/admin/coupons');
}

/* ───────────────────────────── Reviews ───────────────────────────── */

export async function moderateReview(id: string, status: 'approved' | 'rejected') {
  await assertAdmin();
  const [r] = await db.update(review).set({ status }).where(eq(review.id, id)).returning({ productId: review.productId });
  if (!r) return;
  const [agg] = await db
    .select({ avg: sql<number>`COALESCE(AVG(${review.rating}), 0)::float`, n: sql<number>`COUNT(*)::int` })
    .from(review)
    .where(and(eq(review.productId, r.productId), eq(review.status, 'approved')));
  const [{ slug }] = await db
    .update(product)
    .set({ ratingAvg: Math.round(agg.avg * 10) / 10, ratingCount: agg.n })
    .where(eq(product.id, r.productId))
    .returning({ slug: product.slug });
  revalidatePath('/admin/reviews');
  revalidatePath(`/product/${slug}`);
}
