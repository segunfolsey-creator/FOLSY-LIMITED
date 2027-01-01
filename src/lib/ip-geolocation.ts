/**
 * IP Geolocation Service
 * 
 * Uses free ip-api.com service (no API key needed)
 * Limit: 45 requests per minute
 * 
 * Falls back to Vercel/Cloudflare headers if available
 */

export type IpGeoData = {
  ip: string;
  country: string | null;
  countryCode: string | null;
  region: string | null;
  regionName: string | null;
  city: string | null;
  zip: string | null;
  lat: number | null;
  lon: number | null;
  timezone: string | null;
  isp: string | null;
  org: string | null;
  query: string;
};

/**
 * Get geolocation data for an IP address using ip-api.com
 * Free service, no API key required
 * 
 * @param ip - IP address to lookup
 * @returns Geolocation data or null if lookup fails
 */
export async function getIpGeolocation(ip: string): Promise<IpGeoData | null> {
  try {
    // Skip private IPs
    if (isPrivateIP(ip)) {
      return null;
    }

    const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,query`, {
      headers: { 'User-Agent': 'FOLSY-Store/1.0' },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error('[IP Geo] API request failed:', response.status);
      return null;
    }

    const data = await response.json();

    if (data.status === 'fail') {
      console.error('[IP Geo] Lookup failed:', data.message);
      return null;
    }

    return {
      ip,
      country: data.country || null,
      countryCode: data.countryCode || null,
      region: data.region || null,
      regionName: data.regionName || null,
      city: data.city || null,
      zip: data.zip || null,
      lat: data.lat || null,
      lon: data.lon || null,
      timezone: data.timezone || null,
      isp: data.isp || null,
      org: data.org || null,
      query: data.query,
    };
  } catch (error) {
    console.error('[IP Geo] Error fetching geolocation:', error);
    return null;
  }
}

/**
 * Check if IP is private/local
 */
function isPrivateIP(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;

  const first = parseInt(parts[0], 10);
  const second = parseInt(parts[1], 10);

  // 127.0.0.0/8 - Loopback
  if (first === 127) return true;

  // 10.0.0.0/8 - Private
  if (first === 10) return true;

  // 172.16.0.0/12 - Private
  if (first === 172 && second >= 16 && second <= 31) return true;

  // 192.168.0.0/16 - Private
  if (first === 192 && second === 168) return true;

  // localhost
  if (ip === '::1' || ip === 'localhost') return true;

  return false;
}

/**
 * Enhanced analytics event with full geolocation
 * Use this when you need detailed location info
 */
export async function getEnhancedIpInfo(ip: string | null, vercelCountry?: string | null, vercelCity?: string | null): Promise<{
  ip: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  lat: number | null;
  lon: number | null;
  isp: string | null;
  timezone: string | null;
}> {
  if (!ip) {
    return {
      ip: null,
      country: vercelCountry || null,
      city: vercelCity || null,
      region: null,
      lat: null,
      lon: null,
      isp: null,
      timezone: null,
    };
  }

  // If Vercel already provided country and city, we can skip the API call
  // unless we need lat/lon for mapping
  const needsFullLookup = !vercelCountry || !vercelCity;

  if (!needsFullLookup) {
    return {
      ip,
      country: vercelCountry,
      city: vercelCity,
      region: null,
      lat: null,
      lon: null,
      isp: null,
      timezone: null,
    };
  }

  // Do full IP lookup
  const geo = await getIpGeolocation(ip);

  if (!geo) {
    return {
      ip,
      country: vercelCountry || null,
      city: vercelCity || null,
      region: null,
      lat: null,
      lon: null,
      isp: null,
      timezone: null,
    };
  }

  return {
    ip: geo.ip,
    country: geo.country || vercelCountry || null,
    city: geo.city || vercelCity || null,
    region: geo.regionName,
    lat: geo.lat,
    lon: geo.lon,
    isp: geo.isp,
    timezone: geo.timezone,
  };
}
