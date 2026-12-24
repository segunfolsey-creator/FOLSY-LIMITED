import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { product, productVariant, category } from '@/db/schema';
import { requireAdmin } from '@/lib/session';
import { eq } from 'drizzle-orm';

/**
 * Bulk Product Import API
 * POST /api/admin/bulk-products
 * 
 * Accepts JSON array of products to create in bulk
 * Makes it easy for Simon to import products from spreadsheets
 */

type BulkProductInput = {
  name: string;
  description: string;
  brand: string;
  categorySlug: string;
  price: number;
  compareAtPrice?: number;
  images?: Array<{ url: string; alt: string }>;
  details?: string[];
  tags?: string[];
  variants: Array<{
    sku: string;
    size: string;
    color: string;
    colorHex: string;
    stock: number;
  }>;
};

export async function POST(request: NextRequest) {
  try {
    // Require admin authentication
    await requireAdmin();

    const body = await request.json();
    const products: BulkProductInput[] = Array.isArray(body) ? body : [body];

    if (products.length === 0) {
      return NextResponse.json(
        { error: 'No products provided' },
        { status: 400 }
      );
    }

    const results = {
      success: [] as string[],
      errors: [] as { product: string; error: string }[],
    };

    // Process each product
    for (const productData of products) {
      try {
        // Validate required fields
        if (!productData.name || !productData.price || !productData.categorySlug) {
          results.errors.push({
            product: productData.name || 'Unknown',
            error: 'Missing required fields (name, price, categorySlug)',
          });
          continue;
        }

        // Find category
        const cat = await db.query.category.findFirst({
          where: eq(category.slug, productData.categorySlug),
        });

        if (!cat) {
          results.errors.push({
            product: productData.name,
            error: `Category "${productData.categorySlug}" not found`,
          });
          continue;
        }

        // Generate slug from name
        const slug = productData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

        // Check if product already exists
        const existing = await db.query.product.findFirst({
          where: eq(product.slug, slug),
        });

        if (existing) {
          results.errors.push({
            product: productData.name,
            error: 'Product with this name already exists',
          });
          continue;
        }

        // Create product
        const [newProduct] = await db
          .insert(product)
          .values({
            name: productData.name,
            slug,
            description: productData.description || '',
            details: productData.details || [],
            brand: productData.brand || 'FOLSY',
            categoryId: cat.id,
            price: productData.price,
            compareAtPrice: productData.compareAtPrice,
            images: productData.images || [],
            tags: productData.tags || [],
            status: 'active',
          })
          .returning();

        // Create variants
        if (productData.variants && productData.variants.length > 0) {
          for (const variant of productData.variants) {
            await db.insert(productVariant).values({
              productId: newProduct.id,
              sku: variant.sku,
              size: variant.size,
              color: variant.color,
              colorHex: variant.colorHex || '#000000',
              stock: variant.stock,
            });
          }
        }

        results.success.push(productData.name);
      } catch (error) {
        results.errors.push({
          product: productData.name,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      message: `Processed ${products.length} products`,
      created: results.success.length,
      failed: results.errors.length,
      results,
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    return NextResponse.json(
      { error: 'Failed to process bulk import' },
      { status: 500 }
    );
  }
}
