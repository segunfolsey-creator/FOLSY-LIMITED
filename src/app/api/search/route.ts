import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/db';
import { analyticsEvent } from '@/db/schema';
import { searchSuggestions } from '@/server/catalog';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? '';
  const data = await searchSuggestions(q);
  // Fire-and-forget search analytics
  try {
    await db.insert(analyticsEvent).values({
      eventType: 'search',
      sessionId: crypto.randomUUID(),
      metadata: { query: q },
    });
  } catch { /* analytics must not affect search */ }
  return NextResponse.json(data, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
}
