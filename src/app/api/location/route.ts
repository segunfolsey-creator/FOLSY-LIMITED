import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/location
 * Detects customer's approximate location from their IP address.
 * Uses ip-api.com — free, no API key, 45 req/min limit.
 * Returns city, state/region, country.
 *
 * Called silently on checkout page load to pre-fill city/state fields.
 */
export async function GET(req: NextRequest) {
  try {
    // Get IP from request headers (works on Vercel)
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded
      ? forwarded.split(',')[0].trim()
      : req.headers.get('x-real-ip') || '';

    // Don't call external API for localhost/private IPs
    if (!ip || ip === '::1' || ip === '127.0.0.1' || ip.startsWith('192.168') || ip.startsWith('10.')) {
      return NextResponse.json({
        success: true,
        local:   true,
        city:    '',
        state:   '',
        country: 'Nigeria',
        note:    'Running locally — location detection skipped',
      });
    }

    // ip-api.com — free, no key needed, returns Nigerian states correctly
    const res = await fetch(
      `http://ip-api.com/json/${ip}?fields=status,city,regionName,country,countryCode,lat,lon`,
      { next: { revalidate: 3600 } } // cache per-IP for 1 hour
    );

    if (!res.ok) throw new Error(`ip-api returned ${res.status}`);

    const data = await res.json();

    if (data.status !== 'success') {
      return NextResponse.json({ success: true, city: '', state: '', country: 'Nigeria' });
    }

    return NextResponse.json({
      success:  true,
      city:     data.city       || '',
      state:    data.regionName || '',
      country:  data.country    || '',
      lat:      data.lat,
      lon:      data.lon,
    }, {
      headers: { 'Cache-Control': 'private, max-age=3600' },
    });
  } catch (err: any) {
    console.warn('[location] IP lookup failed:', err.message);
    // Silently fall back — never break checkout
    return NextResponse.json({ success: true, city: '', state: '', country: 'Nigeria' });
  }
}
