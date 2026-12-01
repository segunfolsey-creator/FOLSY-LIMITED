import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Cache the exchange rate for 1 hour — avoids hitting the API on every request
let cachedRate: number | null = null;
let cacheTime  = 0;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour in ms

export async function GET() {
  try {
    const now = Date.now();

    // Return cached rate if still fresh
    if (cachedRate && now - cacheTime < CACHE_TTL) {
      return NextResponse.json(
        { success: true, rate: cachedRate, cached: true },
        { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600' } }
      );
    }

    // Fetch live rate from open.er-api.com — free, no API key required
    // Base currency: NGN → we want USD rate (how many USD per 1 NGN)
    const res = await fetch('https://open.er-api.com/v6/latest/NGN', {
      next: { revalidate: 3600 }, // Next.js fetch cache — revalidate every hour
    });

    if (!res.ok) throw new Error(`Exchange rate API returned ${res.status}`);

    const data = await res.json();

    if (data.result !== 'success' || !data.rates?.USD) {
      throw new Error('Invalid response from exchange rate API');
    }

    // data.rates.USD = how many USD you get for 1 NGN
    const usdPerNgn: number = data.rates.USD;

    // Cache it
    cachedRate = usdPerNgn;
    cacheTime  = now;

    return NextResponse.json(
      { success: true, rate: usdPerNgn, cached: false, lastUpdated: new Date().toISOString() },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=600' } }
    );
  } catch (err: any) {
    console.error('Exchange rate fetch error:', err.message);

    // Fallback rate if API fails — approximate NGN/USD rate
    // This ensures the app never breaks even if the API is down
    const FALLBACK_RATE = 1 / 1580; // 1 NGN ≈ 0.000633 USD (₦1,580 per $1)

    return NextResponse.json(
      { success: false, rate: FALLBACK_RATE, cached: false, error: 'Using fallback rate' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
