import { asc, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { db } from '@/db';
import { category, product, productVariant } from '@/db/schema';
import { features } from '@/lib/config';
import { ProductEditor } from '../product-editor';
import { DeleteProductButton } from './delete-button';

export const metadata = { title: 'Edit product' };

export default async function EditProduct(props: PageProps<'/admin/products/[id]'>) {
  const { id } = await props.params;
  const [p] = await db.select().from(product).where(eq(product.id, id));
  if (!p) notFound();
  const [variants, cats] = await Promise.all([
    db.select().from(productVariant).where(eq(productVariant.productId, id)).orderBy(asc(productVariant.sortOrder)),
    db.select({ id: category.id, name: category.name }).from(category).orderBy(asc(category.sortOrder)),
  ]);
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <DeleteProductButton id={p.id} />
      </div>
      <ProductEditor
        categories={cats}
        upload={features.cloudinary}
        initial={{
          id: p.id,
          name: p.name,
          slug: p.slug,
          brand: p.brand,
          categoryId: p.categoryId,
          description: p.description,
          details: p.details,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          saleEndsAt: p.saleEndsAt ? p.saleEndsAt.toISOString().slice(0, 16) : null,
          images: p.images,
          tags: p.tags,
          status: p.status,
          condition: p.condition,
          featured: p.featured,
          variants: variants.map((v) => ({ id: v.id, sku: v.sku, size: v.size, color: v.color, colorHex: v.colorHex, stock: v.stock })),
        }}
      />
    </div>
  );
}
