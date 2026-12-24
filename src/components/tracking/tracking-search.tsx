'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoaderIcon } from 'lucide-react';
import { TrackingDisplay } from './tracking-display';

type Props = {
  initialTracking?: string;
  initialEmail?: string;
};

export function TrackingSearch({ initialTracking, initialEmail }: Props) {
  const [trackingNumber, setTrackingNumber] = useState(initialTracking || '');
  const [email, setEmail] = useState(initialEmail || '');
  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setTracking(null);

    try {
      const response = await fetch('/api/tracking/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to find tracking information');
        return;
      }

      setTracking(data);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSearch} className="space-y-4">
        <div>
          <Label htmlFor="trackingNumber">Tracking Number</Label>
          <Input
            id="trackingNumber"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="TRK-20261222-1234"
            required
          />
        </div>

        <div>
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
          Track Order
        </Button>
      </form>

      {tracking && (
        <div className="mt-8">
          <TrackingDisplay tracking={tracking} />
        </div>
      )}
    </div>
  );
}
