import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import { getAnalyticsReport } from '@/lib/db';

// Admin-only — Folsey Limited analytics dashboard
export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdmin(req);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const days = Math.min(parseInt(searchParams.get('days') || '30'), 365);

    const report = await getAnalyticsReport(days);
    return NextResponse.json(
      { success: true, data: report },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: any) {
    console.error('[analytics/report] Error:', err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
