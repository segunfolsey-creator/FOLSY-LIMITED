'use client';

import { useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type GeoResult = {
  ip: string;
  country: string | null;
  city: string | null;
  region: string | null;
  lat: number | null;
  lon: number | null;
  isp: string | null;
  timezone: string | null;
};

export function IpLocationLookup({ ip }: { ip: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeoResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/ip-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Lookup failed');
      }

      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to lookup IP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleLookup}
        disabled={loading}
        className="w-full sm:w-auto"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Looking up...
          </>
        ) : (
          <>
            <MapPin className="size-4" />
            Get Location
          </>
        )}
      </Button>

      {error && (
        <div className="rounded-sm bg-sale/10 p-3 text-sm text-sale">
          {error}
        </div>
      )}

      {result && (
        <div className="rounded-sm border border-line bg-paper p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-soft">IP Address</span>
            <span className="font-mono font-semibold">{result.ip}</span>
          </div>

          {result.country && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Country</span>
              <span className="font-semibold">{result.country}</span>
            </div>
          )}

          {result.region && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Region</span>
              <span>{result.region}</span>
            </div>
          )}

          {result.city && (
            <div className="flex justify-between">
              <span className="text-ink-soft">City</span>
              <span>{result.city}</span>
            </div>
          )}

          {result.lat && result.lon && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Coordinates</span>
              <span className="font-mono text-xs">
                {result.lat.toFixed(4)}, {result.lon.toFixed(4)}
              </span>
            </div>
          )}

          {result.isp && (
            <div className="flex justify-between">
              <span className="text-ink-soft">ISP</span>
              <span className="text-xs">{result.isp}</span>
            </div>
          )}

          {result.timezone && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Timezone</span>
              <span className="text-xs">{result.timezone}</span>
            </div>
          )}

          {result.lat && result.lon && (
            <div className="pt-2 border-t border-line">
              <a
                href={`https://www.google.com/maps?q=${result.lat},${result.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-adire hover:underline font-semibold flex items-center gap-1"
              >
                <MapPin className="size-3" />
                View on Google Maps
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
