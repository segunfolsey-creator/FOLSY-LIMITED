import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/session';
import { getIpGeolocation } from '@/lib/ip-geolocation';

export async function POST(req: NextRequest) {
  try {
    // Only admins can use this endpoint
    await requireAdmin();

    const body = await req.json();
    const { ip } = body;

    if (!ip || typeof ip !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'Invalid IP address' },
        { status: 400 }
      );
    }

    const geo = await getIpGeolocation(ip);

    if (!geo) {
      return NextResponse.json(
        { ok: false, error: 'Could not lookup IP location. IP might be private or invalid.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        ip: geo.ip,
        country: geo.country,
        city: geo.city,
        region: geo.regionName,
        lat: geo.lat,
        lon: geo.lon,
        isp: geo.isp,
        timezone: geo.timezone,
      },
    });
  } catch (error) {
    console.error('[IP Lookup API] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to lookup IP' },
      { status: 500 }
    );
  }
}
