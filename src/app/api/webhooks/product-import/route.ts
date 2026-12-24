import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { product, productVariant, category } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Product Import Webhook
 * POST /api/webhooks/product-import
 * 
 * This endpoint can be used by external automation tools (Zapier, Make.com, etc.)
 * to create products without admin login.
 * 
 * Security: Use a webhook secret in the Authorization header
 * 
 * Example with Zapier:
 * 1. Trigger: New row in Google Sheets
 * 2. Action: POST to this webhook
 * 3. Result: Product created automatically
 */

const WEBHOOK_SECRET = process.env.PRODUCT_WEBHOOK_SECRET || 'change-this-secret-key';

export async function POST(request: NextRequest) {
  try {
    // Verify webhook secret
    const authHeader = request.headers.get('authorization');
    const providedSecret = authHeader?.replace('Bearer ', '');

    if (providedSecret !== WEBHOOK_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid webhook secret' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const products = Array.isArray(body) ? body : [body];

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
        } else {
          // If no variants provided, create a default one
          await db.insert(productVariant).values({
            productId: newProduct.id,
            sku: `${slug}-default`,
            size: 'One Size',
            color: 'Default',
            colorHex: '#000000',
            stock: productData.stock || 0,
          });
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
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}
