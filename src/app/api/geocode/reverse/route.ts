import { NextRequest, NextResponse } from 'next/server';

/**
 * Reverse Geocoding API
 * Converts GPS coordinates (lat, lon) to human-readable address
 * Uses free Nominatim service (OpenStreetMap)
 */

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { latitude, longitude } = body;

    if (!latitude || !longitude) {
      return NextResponse.json(
        { ok: false, error: 'Latitude and longitude required' },
        { status: 400 }
      );
    }

    // Use Nominatim (OpenStreetMap) - Free, no API key needed
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'FOLSY-Store/1.0',
          'Accept-Language': 'en',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Geocoding service unavailable');
    }

    const data = await response.json();

    if (!data || data.error) {
      return NextResponse.json(
        { ok: false, error: 'Could not find address for this location' },
        { status: 404 }
      );
    }

    // Extract Nigerian address components
    const addr = data.address || {};
    
    // Try to build a meaningful address
    const roadOrStreet = addr.road || addr.street || addr.pedestrian || addr.path || '';
    const suburb = addr.suburb || addr.neighbourhood || addr.quarter || '';
    const houseNumber = addr.house_number || '';
    
    // Build line1 address
    let line1 = '';
    if (houseNumber && roadOrStreet) {
      line1 = `${houseNumber} ${roadOrStreet}`;
    } else if (roadOrStreet) {
      line1 = roadOrStreet;
    } else if (suburb) {
      line1 = suburb;
    } else {
      line1 = data.display_name?.split(',')[0] || '';
    }

    // Get city
    const city = addr.city || 
                 addr.town || 
                 addr.municipality || 
                 addr.village || 
                 addr.suburb ||
                 addr.county || 
                 'Lagos';

    // Get state
    const state = addr.state || 
                  addr.region || 
                  addr.province || 
                  'Lagos';

    return NextResponse.json({
      ok: true,
      latitude,
      longitude,
      address: line1.trim(),
      city: city.trim(),
      state: state.trim(),
      fullAddress: data.display_name,
      raw: addr, // For debugging
    });
  } catch (error) {
    console.error('[Geocode] Error:', error);
    return NextResponse.json(
      { ok: false, error: 'Geocoding failed' },
      { status: 500 }
    );
  }
}
