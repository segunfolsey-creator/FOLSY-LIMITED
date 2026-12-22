/* Seeds the demo catalogue, coupons, reviews and the admin account.
   Safe to re-run: existing rows (matched by slug / code / email) are skipped. */
import { hashPassword } from 'better-auth/crypto';
import { eq, sql } from 'drizzle-orm';
import { createDb } from './client';
import * as s from './schema';
import {
  categories,
  coupons,
  productImages,
  products,
  reviewers,
  reviewTemplates,
  slugify,
} from './seed-data';

const db = createDb();

async function ensureUser(name: string, email: string, role: 'admin' | 'customer', password?: string) {
  const [existing] = await db.select().from(s.user).where(eq(s.user.email, email));
  if (existing) {
    if (existing.role !== role && role === 'admin') {
      await db.update(s.user).set({ role }).where(eq(s.user.id, existing.id));
    }
    return existing.id;
  }
  const id = crypto.randomUUID();
  await db.insert(s.user).values({ id, name, email, role, emailVerified: true });
  if (password) {
    await db.insert(s.account).values({
      id: crypto.randomUUID(),
      accountId: id,
      providerId: 'credential',
      userId: id,
      password: await hashPassword(password),
    });
  }
  return id;
}

async function main() {
  console.log('→ Seeding categories');
  const catIds = new Map<string, string>();
  for (const c of categories) {
    const [row] = await db
      .insert(s.category)
      .values({ ...c })
      .onConflictDoUpdate({ target: s.category.slug, set: { name: c.name, image: c.image, description: c.description } })
      .returning({ id: s.category.id });
    catIds.set(c.slug, row.id);
  }

  console.log('→ Seeding products');
  const now = Date.now();
  let created = 0;
  for (const [i, p] of products.entries()) {
    const slug = slugify(p.name);
    const [exists] = await db.select({ id: s.product.id }).from(s.product).where(eq(s.product.slug, slug));
    if (exists) continue;
    const [row] = await db
      .insert(s.product)
      .values({
        slug,
        name: p.name,
        brand: p.brand,
        description: p.description,
        details: p.details,
        categoryId: catIds.get(p.category)!,
        price: p.price,
        compareAtPrice: p.compareAt ?? null,
        saleEndsAt: p.flashHours ? new Date(now + p.flashHours * 3600_000) : null,
        images: productImages(p),
        tags: p.tags ?? [],
        featured: p.featured ?? false,
        soldCount: p.sold ?? 0,
        // Stagger creation dates so "New in" has a meaningful order.
        createdAt: new Date(now - (products.length - i) * 36 * 3600_000),
      })
      .returning({ id: s.product.id });

    const sizes = p.sizes ?? ['One size'];
    let order = 0;
    for (const [color, hex] of p.colors) {
      for (const size of sizes) {
        // Deterministic, varied stock: a few sizes sell out so the UI shows real states.
        const seed = (i * 31 + order * 17) % 23;
        const stock = seed < 2 ? 0 : seed < 5 ? 3 : 8 + (seed % 15);
        await db.insert(s.productVariant).values({
          productId: row.id,
          sku: `FL-${String(i + 1).padStart(3, '0')}-${slugify(color).slice(0, 6).toUpperCase()}-${slugify(size).toUpperCase() || 'OS'}`,
          size,
          color,
          colorHex: hex,
          stock,
          sortOrder: order++,
        });
      }
    }
    created++;
  }
  console.log(`  ${created} new products`);

  console.log('→ Seeding coupons');
  for (const c of coupons) {
    await db.insert(s.coupon).values(c).onConflictDoNothing({ target: s.coupon.code });
  }

  console.log('→ Seeding reviews');
  const reviewerIds: string[] = [];
  for (const r of reviewers) reviewerIds.push(await ensureUser(r.name, r.email, 'customer'));
  const allProducts = await db.select({ id: s.product.id }).from(s.product);
  for (const [i, p] of allProducts.entries()) {
    const count = (i % 4) + (i % 3 === 0 ? 1 : 0);
    for (let k = 0; k < count; k++) {
      const t = reviewTemplates[(i + k * 2) % reviewTemplates.length];
      await db
        .insert(s.review)
        .values({
          productId: p.id,
          userId: reviewerIds[(i + k) % reviewerIds.length],
          rating: t.rating,
          title: t.title,
          body: t.body,
          fit: t.fit,
          verifiedPurchase: true,
          status: 'approved',
          createdAt: new Date(now - (k + 1) * (i + 3) * 86_400_000),
        })
        .onConflictDoNothing();
    }
  }
  await db.execute(sql`
    UPDATE product p SET
      rating_avg = COALESCE(r.avg, 0),
      rating_count = COALESCE(r.cnt, 0)
    FROM (
      SELECT product_id, AVG(rating)::real AS avg, COUNT(*)::int AS cnt
      FROM review WHERE status = 'approved' GROUP BY product_id
    ) r
    WHERE r.product_id = p.id
  `);

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    console.log(`→ Ensuring admin account ${adminEmail}`);
    await ensureUser('Segun Oluwole', adminEmail.toLowerCase(), 'admin', adminPassword);
  } else {
    console.log('  (Set ADMIN_EMAIL and ADMIN_PASSWORD to create an admin account.)');
  }

  console.log('✓ Seed complete');
  process.exit(0);
}

main().catch((err) => {
  console.error('✗ Seed failed:', err);
  process.exit(1);
});
