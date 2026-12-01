import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import { getProducts, saveProduct, updateProductInDb, deleteProductFromDb } from '@/lib/db';

// Public product list — cache at CDN edge for 60s, serve stale for 5min
const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

// Valid Folsey Limited fashion categories
const VALID_CATEGORIES = new Set([
  'women-clothing',
  'men-clothing',
  'shoes',
  'bags',
  'accessories',
  'kids',
]);

export async function GET() {
  try {
    const products = await getProducts();
    return NextResponse.json({ success: true, data: products }, { headers: CACHE_HEADERS });
  } catch {
    return NextResponse.json({ success: true, data: [] }, { headers: CACHE_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdmin(req);
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
  }
  try {
    const body = await req.json();
    if (!body.id || !body.name || !body.priceNGN) {
      return NextResponse.json({ success: false, error: 'id, name and priceNGN are required' }, { status: 400 });
    }
    // SECURITY: Validate product id format — alphanumeric + hyphens only
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(String(body.id))) {
      return NextResponse.json({ success: false, error: 'Invalid product id format' }, { status: 400 });
    }
    // SECURITY: Validate numeric fields
    const priceNGN = Number(body.priceNGN);
    if (!isFinite(priceNGN) || priceNGN <= 0 || priceNGN > 10_000_000) {
      return NextResponse.json({ success: false, error: 'priceNGN must be a positive number up to 10,000,000' }, { status: 400 });
    }
    if (body.stockCount !== undefined) {
      const stock = Number(body.stockCount);
      if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
        return NextResponse.json({ success: false, error: 'stockCount must be a non-negative integer' }, { status: 400 });
      }
    }
    // Validate category if provided
    if (body.category && !VALID_CATEGORIES.has(body.category)) {
      return NextResponse.json(
        { success: false, error: `Invalid category. Must be one of: ${[...VALID_CATEGORIES].join(', ')}` },
        { status: 400 }
      );
    }
    // Enforce field length limits
    if (body.name?.length > 200) {
      return NextResponse.json({ success: false, error: 'Product name too long (max 200 chars)' }, { status: 400 });
    }
    if (body.description?.length > 5000) {
      return NextResponse.json({ success: false, error: 'Description too long (max 5000 chars)' }, { status: 400 });
    }
    const result = await saveProduct(body);
    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: true, data: null });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdmin(req);
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
  }
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Product id is required' }, { status: 400 });
    }
    // Validate category if being updated
    if (body.category && !VALID_CATEGORIES.has(body.category)) {
      return NextResponse.json(
        { success: false, error: `Invalid category. Must be one of: ${[...VALID_CATEGORIES].join(', ')}` },
        { status: 400 }
      );
    }
    const { id, ...updates } = body;
    const result = await updateProductInDb(id, updates);
    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: true, data: null });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdmin(req);
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Product id is required' }, { status: 400 });
    }
    await deleteProductFromDb(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
