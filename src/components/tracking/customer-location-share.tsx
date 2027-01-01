'use client';

import { useState, useEffect, useRef } from 'react';
import { MapPin, MapPinOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

type Props = {
  orderId: string;
  trackingNumber: string;
};

export function CustomerLocationShare({ orderId, trackingNumber }: Props) {
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const startSharing = async () => {
    if (!navigator.geolocation) {
      toast.error('Location services not supported on this device');
      return;
    }

    setLoading(true);

    try {
      // Request permission first
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      // Permission granted, start watching
      watchIdRef.current = navigator.geolocation.watchPosition(
        async (pos) => {
          const now = Date.now();
          // Only update every 30 seconds to save battery and API calls
          if (now - lastUpdateRef.current < 30000) {
            return;
          }

          lastUpdateRef.current = now;

          try {
            await fetch('/api/tracking/share-location', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId,
                trackingNumber,
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
              }),
            });
          } catch (error) {
            console.error('[Location Share] Update failed:', error);
          }
        },
        (error) => {
          console.error('[Location Share] Watch error:', error);
          stopSharing();
          toast.error('Location tracking stopped due to an error');
        },
        {
          enableHighAccuracy: true,
          maximumAge: 5000,
          timeout: 30000,
        }
      );

      setSharing(true);
      setLoading(false);
      toast.success('Sharing your location with courier. Updates every 30 seconds.');
    } catch (error: any) {
      setLoading(false);

      if (error.code === 1) {
        toast.error('Location permission denied');
      } else if (error.code === 2) {
        toast.error('Location unavailable');
      } else {
        toast.error('Could not start location sharing');
      }
    }
  };

  const stopSharing = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharing(false);
    toast.info('Stopped sharing your location');
  };

  return (
    <div className="rounded-sm border border-line bg-paper p-4">
      <div className="flex items-start gap-3">
        <MapPin className="size-5 text-adire flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm">Help your courier find you</h3>
          <p className="mt-1 text-xs text-ink-soft">
            {sharing
              ? 'Sharing your live location. Keep this page open for continuous updates.'
              : 'Share your location to help the courier reach you faster. Your location is only shared while this page is open.'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        {sharing ? (
          <>
            <div className="flex items-center gap-2 text-xs text-ok">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-ok" />
              </span>
              Sharing location
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={stopSharing}
              className="ml-auto"
            >
              <MapPinOff className="size-4" />
              Stop Sharing
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={startSharing}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                <MapPin className="size-4" />
                Share My Location
              </>
            )}
          </Button>
        )}
      </div>

      {sharing && (
        <div className="mt-3 rounded-sm bg-mist px-3 py-2">
          <p className="text-2xs text-ink-soft">
            <span className="font-semibold">Privacy:</span> Your location is only visible to the admin/courier delivering your order. 
            Stop sharing anytime by closing this page or clicking "Stop Sharing".
          </p>
        </div>
      )}
    </div>
  );
}
