import { asc } from 'drizzle-orm';
import { db } from '@/db';
import { category } from '@/db/schema';
import { features } from '@/lib/config';
import { ProductEditor } from '../product-editor';

export const metadata = { title: 'New product' };

export default async function NewProduct() {
  const cats = await db.select({ id: category.id, name: category.name }).from(category).orderBy(asc(category.sortOrder));
  return <ProductEditor categories={cats} upload={features.cloudinary} />;
}
