import { type NextRequest, NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { db } from '@/db';
import { analyticsEvent } from '@/db/schema';
import { getSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      eventType: string;
      path?: string;
      productId?: string;
      orderId?: string;
      metadata?: Record<string, unknown>;
    };

    const reqHeaders = await headers();
    const country = reqHeaders.get('CF-IPCountry') ?? reqHeaders.get('X-Vercel-IP-Country') ?? null;
    const city = reqHeaders.get('X-Vercel-IP-City') ?? null;
    const referrer = reqHeaders.get('referer') ?? null;
    const ip = reqHeaders.get('CF-Connecting-IP') ?? reqHeaders.get('X-Real-IP') ?? reqHeaders.get('X-Forwarded-For')?.split(',')[0]?.trim() ?? null;

    const jar = await cookies();
    let sessionId = jar.get('folsy_sid')?.value ?? null;
    const isNewSession = !sessionId;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
    }

    const session = await getSession();
    const userId = session?.user.id ?? null;

    await db.insert(analyticsEvent).values({
      eventType: body.eventType,
      path: body.path ?? null,
      productId: body.productId ?? null,
      orderId: body.orderId ?? null,
      userId,
      sessionId,
      country,
      city,
      ip,
      referrer,
      metadata: body.metadata ?? null,
    });

    const res = NextResponse.json({ ok: true });
    if (isNewSession) {
      res.cookies.set('folsy_sid', sessionId, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
        secure: process.env.NODE_ENV === 'production',
      });
    }
    return res;
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
