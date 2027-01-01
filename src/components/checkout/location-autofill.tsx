'use client';

import { useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type LocationData = {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state: string;
};

type Props = {
  onLocationFound: (data: { line1: string; city: string; state: string }) => void;
};

export function LocationAutofill({ onLocationFound }: Props) {
  const [loading, setLoading] = useState(false);

  const handleGetLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Location services not supported on this device');
      return;
    }

    setLoading(true);

    try {
      // Get GPS coordinates
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
      });

      const { latitude, longitude } = position.coords;

      // Reverse geocode to get address
      const response = await fetch('/api/geocode/reverse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude, longitude }),
      });

      if (!response.ok) {
        throw new Error('Failed to get address from location');
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.error || 'Could not determine address');
      }

      // Auto-fill the form
      onLocationFound({
        line1: data.address || '',
        city: data.city || '',
        state: data.state || 'Lagos',
      });

      toast.success('Location detected! Please verify the address.');
    } catch (error: any) {
      console.error('[Location] Error:', error);

      if (error.code === 1) {
        toast.error('Location permission denied. Please enable location services.');
      } else if (error.code === 2) {
        toast.error('Location unavailable. Please check your device settings.');
      } else if (error.code === 3) {
        toast.error('Location request timed out. Please try again.');
      } else {
        toast.error('Could not get your location. Please enter manually.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleGetLocation}
      disabled={loading}
      className="text-xs sm:text-sm whitespace-nowrap px-2.5 sm:px-3"
    >
      {loading ? (
        <>
          <Loader2 className="size-3.5 sm:size-4 animate-spin" />
          <span className="hidden xs:inline">Getting...</span>
        </>
      ) : (
        <>
          <MapPin className="size-3.5 sm:size-4" />
          <span className="hidden xs:inline">Use My Location</span>
          <span className="xs:hidden">Location</span>
        </>
      )}
    </Button>
  );
}
