'use client';

import { useEffect, useRef, useState } from 'react';
import { LoaderIcon } from 'lucide-react';

type Location = {
  latitude: number;
  longitude: number;
  address: string;
};

type Props = {
  currentLocation: Location;
  destination: Location | { city: string; state: string };
  locationHistory: Array<{ location: Location }>;
};

// Leaflet types
declare global {
  interface Window {
    L: any;
  }
}

export function DeliveryMap({ currentLocation, destination, locationHistory }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Load Leaflet CSS
    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    cssLink.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    cssLink.crossOrigin = '';
    document.head.appendChild(cssLink);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.async = true;

    script.onload = () => {
      if (!mapRef.current || !window.L) return;

      try {
        const L = window.L;

        // Initialize map
        const map = L.map(mapRef.current, {
          center: [currentLocation.latitude, currentLocation.longitude],
          zoom: 13,
          zoomControl: true,
          attributionControl: true,
        });

        mapInstanceRef.current = map;

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        // Custom icon for courier (blue)
        const courierIcon = L.divIcon({
          className: 'custom-courier-marker',
          html: `
            <div style="
              width: 24px;
              height: 24px;
              background-color: #4285F4;
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
              animation: pulse 2s infinite;
            "></div>
            <style>
              @keyframes pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.2); opacity: 0.7; }
              }
            </style>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        // Add courier marker
        const courierMarker = L.marker(
          [currentLocation.latitude, currentLocation.longitude],
          { icon: courierIcon, title: 'Courier Location' }
        ).addTo(map);

        courierMarker.bindPopup(`
          <div style="text-align: center;">
            <strong>🚚 Courier Location</strong><br/>
            <small>${currentLocation.address}</small>
          </div>
        `);

        // Add destination marker if available
        if ('latitude' in destination) {
          const destIcon = L.divIcon({
            className: 'custom-dest-marker',
            html: `
              <div style="
                width: 20px;
                height: 20px;
                background-color: #34A853;
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
              "></div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          });

          const destMarker = L.marker(
            [destination.latitude, destination.longitude],
            { icon: destIcon, title: 'Delivery Address' }
          ).addTo(map);

          destMarker.bindPopup(`
            <div style="text-align: center;">
              <strong>📍 Delivery Address</strong><br/>
              <small>${destination.address}</small>
            </div>
          `);

          // Draw route line
          const routeLine = L.polyline(
            [
              [currentLocation.latitude, currentLocation.longitude],
              [destination.latitude, destination.longitude],
            ],
            {
              color: '#4285F4',
              weight: 3,
              opacity: 0.7,
              dashArray: '10, 5',
            }
          ).addTo(map);

          // Fit bounds to show all markers
          const bounds = L.latLngBounds([
            [currentLocation.latitude, currentLocation.longitude],
            [destination.latitude, destination.longitude],
          ]);
          map.fitBounds(bounds, { padding: [50, 50] });
        }

        // Add location history trail
        if (locationHistory.length > 1) {
          const historyPath = locationHistory.map((h) => [
            h.location.latitude,
            h.location.longitude,
          ]);

          L.polyline(historyPath, {
            color: '#9CA3AF',
            weight: 2,
            opacity: 0.5,
            dashArray: '5, 5',
          }).addTo(map);

          // Add small markers for history points
          locationHistory.forEach((h, index) => {
            if (index < locationHistory.length - 1) {
              const historyIcon = L.divIcon({
                className: 'history-marker',
                html: `
                  <div style="
                    width: 8px;
                    height: 8px;
                    background-color: #9CA3AF;
                    border: 2px solid white;
                    border-radius: 50%;
                  "></div>
                `,
                iconSize: [8, 8],
                iconAnchor: [4, 4],
              });

              L.marker([h.location.latitude, h.location.longitude], {
                icon: historyIcon,
              }).addTo(map);
            }
          });
        }

        setLoading(false);
      } catch (err) {
        console.error('Error initializing map:', err);
        setError('Failed to load map');
        setLoading(false);
      }
    };

    script.onerror = () => {
      setError('Failed to load map library');
      setLoading(false);
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      if (cssLink.parentNode) {
        cssLink.parentNode.removeChild(cssLink);
      }
    };
  }, [currentLocation, destination, locationHistory]);

  if (error) {
    return (
      <div className="flex h-96 items-center justify-center bg-muted">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Contact support if this problem persists
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-muted">
          <LoaderIcon className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}
      <div ref={mapRef} className="h-96 w-full" />
      <div className="absolute bottom-4 left-4 rounded-lg bg-white p-3 shadow-lg">
        <div className="flex items-center gap-2 text-sm">
          <div className="h-3 w-3 rounded-full bg-blue-500" />
          <span className="font-medium">Courier Location</span>
        </div>
        {'latitude' in destination && (
          <div className="mt-2 flex items-center gap-2 text-sm">
            <div className="h-3 w-3 rounded-full bg-green-500" />
            <span className="font-medium">Delivery Address</span>
          </div>
        )}
        {locationHistory.length > 0 && (
          <div className="mt-2 flex items-center gap-2 text-sm">
            <div className="h-3 w-0.5 bg-gray-400" style={{ height: '12px' }} />
            <span className="font-medium text-gray-600">Route History</span>
          </div>
        )}
      </div>
    </div>
  );
}
