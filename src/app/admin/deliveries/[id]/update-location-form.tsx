'use client';

import { useState } from 'react';
import type { DeliveryLocation } from '@/db/schema';
import { updateLocationAction } from './actions';

export function UpdateLocationForm({
  deliveryId,
  currentLocation,
}: {
  deliveryId: string;
  currentLocation?: DeliveryLocation;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [useCoords, setUseCoords] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);

    let location: DeliveryLocation;

    if (useCoords) {
      const latitude = parseFloat(formData.get('latitude') as string);
      const longitude = parseFloat(formData.get('longitude') as string);

      if (isNaN(latitude) || isNaN(longitude)) {
        setError('Invalid coordinates');
        setIsSubmitting(false);
        return;
      }

      location = {
        latitude,
        longitude,
        address: formData.get('address') as string,
        timestamp: new Date().toISOString(),
      };
    } else {
      const address = formData.get('address') as string;
      if (!address.trim()) {
        setError('Address is required');
        setIsSubmitting(false);
        return;
      }

      const result = await updateLocationAction(deliveryId, { address });
      setIsSubmitting(false);

      if (!result.ok) {
        setError(result.error || 'Failed to update location');
      }
      return;
    }

    const result = await updateLocationAction(deliveryId, { location });
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Failed to update location');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          onClick={() => setUseCoords(false)}
          className={`flex-1 rounded-sm px-3 py-1.5 text-xs font-semibold ${
            !useCoords ? 'bg-ink text-paper' : 'bg-mist text-ink hover:bg-mist-deep'
          }`}
        >
          By Address
        </button>
        <button
          type="button"
          onClick={() => setUseCoords(true)}
          className={`flex-1 rounded-sm px-3 py-1.5 text-xs font-semibold ${
            useCoords ? 'bg-ink text-paper' : 'bg-mist text-ink hover:bg-mist-deep'
          }`}
        >
          By Coordinates
        </button>
      </div>

      {useCoords ? (
        <>
          <div>
            <label htmlFor="latitude" className="mb-1 block text-xs font-semibold">
              Latitude
            </label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              defaultValue={currentLocation?.latitude}
              required
              className="field w-full text-sm"
              placeholder="e.g., 6.5244"
            />
          </div>

          <div>
            <label htmlFor="longitude" className="mb-1 block text-xs font-semibold">
              Longitude
            </label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              defaultValue={currentLocation?.longitude}
              required
              className="field w-full text-sm"
              placeholder="e.g., 3.3792"
            />
          </div>

          <div>
            <label htmlFor="address" className="mb-1 block text-xs font-semibold">
              Address (Optional)
            </label>
            <input
              id="address"
              name="address"
              type="text"
              defaultValue={currentLocation?.address}
              className="field w-full text-sm"
              placeholder="Descriptive address"
            />
          </div>
        </>
      ) : (
        <div>
          <label htmlFor="address" className="mb-1 block text-xs font-semibold">
            Address
          </label>
          <input
            id="address"
            name="address"
            type="text"
            defaultValue={currentLocation?.address}
            required
            className="field w-full text-sm"
            placeholder="e.g., 123 Main St, Lagos"
          />
          <p className="mt-1 text-xs text-ink-soft">
            Address will be geocoded to coordinates automatically
          </p>
        </div>
      )}

      {currentLocation && (
        <div className="rounded-sm bg-mist/40 p-2 text-xs text-ink-soft">
          Current: {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
        </div>
      )}

      {error && <p className="text-sm text-sale">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-sm bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-night disabled:opacity-50"
      >
        {isSubmitting ? 'Updating...' : 'Update Location'}
      </button>
    </form>
  );
}
