import { NextRequest, NextResponse } from 'next/server';
import { upsertSession, insertEvent } from '@/lib/db';

// Allowlist of valid event types — prevents data poisoning and stored XSS
const VALID_EVENT_TYPES = new Set([
  'page_view', 'product_view', 'add_to_cart', 'purchase',
  'search', 'wishlist', 'review_submit',
]);

// Validate session ID — alphanumeric + hyphens only, 8–64 chars
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

function clamp(val: string | undefined, max: number): string | undefined {
  if (!val) return undefined;
  return String(val).slice(0, max);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, session, event } = body;

    // ── Session heartbeat / end ────────────────────────────────────────────
    if (type === 'session') {
      if (!session?.id || !SESSION_ID_REGEX.test(session.id)) {
        return NextResponse.json({ success: false, error: 'Invalid session id' }, { status: 400 });
      }
      const durationSec = typeof session.durationSec === 'number'
        ? Math.min(Math.max(0, Math.floor(session.durationSec)), 86400) // cap at 24h
        : undefined;
      const pageCount = typeof session.pageCount === 'number'
        ? Math.min(Math.max(0, Math.floor(session.pageCount)), 1000)
        : 0;

      await upsertSession({
        id:          session.id,
        endedAt:     session.endedAt || undefined,
        durationSec,
        pageCount,
        isBounce:    session.isBounce ?? true,
      });
      return NextResponse.json({ success: true });
    }

    // ── Analytics event ────────────────────────────────────────────────────
    if (type === 'event') {
      if (!event?.sessionId || !SESSION_ID_REGEX.test(event.sessionId)) {
        return NextResponse.json({ success: false, error: 'Invalid session id' }, { status: 400 });
      }
      if (!event?.eventType || !VALID_EVENT_TYPES.has(event.eventType)) {
        return NextResponse.json({ success: false, error: 'Invalid event type' }, { status: 400 });
      }
      // Clamp all string fields to prevent data bloat and stored XSS
      await insertEvent({
        sessionId:   event.sessionId,
        eventType:   event.eventType,
        tab:         clamp(event.tab, 50),
        productId:   clamp(event.productId, 100),
        productName: clamp(event.productName, 200),
        category:    clamp(event.category, 100),
        searchQuery: clamp(event.searchQuery, 200),
        valueNgn:    typeof event.valueNgn === 'number' ? Math.min(event.valueNgn, 100_000_000) : undefined,
        meta:        undefined, // drop meta entirely — too risky to accept arbitrary objects
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Unknown type' }, { status: 400 });
  } catch (err: any) {
    console.error('[analytics] Error:', err.message);
    return NextResponse.json({ success: true }); // silently succeed — never break customer experience
  }
}
