import type { MetadataRoute } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { category, product } from '@/db/schema';
import { siteConfig } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = siteConfig.url;
  const [products, categories] = await Promise.all([
    db.select({ slug: product.slug, updatedAt: product.updatedAt }).from(product).where(eq(product.status, 'active')),
    db.select({ slug: category.slug }).from(category),
  ]);
  return [
    { url: u, changeFrequency: 'daily', priority: 1, alternates: { languages: { 'en-NG': u } } },
    { url: `${u}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${u}/sale`, changeFrequency: 'daily', priority: 0.8 },
    ...categories.map((c) => ({ url: `${u}/shop/${c.slug}`, changeFrequency: 'daily' as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${u}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...['help', 'about', 'track'].map((p) => ({ url: `${u}/${p}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...['privacy', 'terms'].map((p) => ({ url: `${u}/${p}`, changeFrequency: 'monthly' as const, priority: 0.3 })),
  ];
}
