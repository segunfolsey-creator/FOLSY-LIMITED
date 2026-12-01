import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthAsync } from '@/lib/auth';
import { getReviewsByProduct, saveReview, getUserByEmail } from '@/lib/db';

// Reviews cached for 30s at CDN edge
const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json({ success: false, error: 'productId is required' }, { status: 400 });
    }

    const reviews = await getReviewsByProduct(productId);
    return NextResponse.json({ success: true, data: reviews }, { headers: CACHE_HEADERS });
  } catch (err) {
    console.error('GET /api/reviews error:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // Require authentication — verifies JWT signature properly
  const auth = await verifyAuthAsync(req);
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { productId, rating, title, comment, verifiedPurchase } = body;

    // Validate required fields
    if (!productId || !rating || !comment) {
      return NextResponse.json(
        { success: false, error: 'productId, rating and comment are required' },
        { status: 400 }
      );
    }
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, error: 'Rating must be between 1 and 5' }, { status: 400 });
    }
    if (comment.length > 2000) {
      return NextResponse.json({ success: false, error: 'Comment too long (max 2000 chars)' }, { status: 400 });
    }

    // Generate id server-side — never trust the client
    const id = crypto.randomUUID();

    // Fetch display name from DB for trustworthy userName
    let userName = auth.email.split('@')[0]; // safe fallback
    try {
      const user = await getUserByEmail(auth.email);
      if (user?.full_name) userName = user.full_name;
    } catch { /* use fallback */ }

    const result = await saveReview({
      id,
      productId,
      userId:           auth.userId,
      userName,
      rating:           Number(rating),
      title:            title?.slice(0, 200) || undefined,
      comment:          comment.slice(0, 2000),
      verifiedPurchase: verifiedPurchase ?? false,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error('POST /api/reviews error:', err);
    return NextResponse.json({ success: false, error: 'Failed to save review' }, { status: 500 });
  }
}
