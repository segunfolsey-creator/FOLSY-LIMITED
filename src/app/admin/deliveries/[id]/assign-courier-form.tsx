'use client';

import { useState } from 'react';
import { assignCourierAction } from './actions';

export function AssignCourierForm({
  deliveryId,
  currentCourier,
}: {
  deliveryId: string;
  currentCourier?: { name: string; phone: string; vehicle?: string };
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const result = await assignCourierAction(deliveryId, {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      vehicle: (formData.get('vehicle') as string) || undefined,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setError('Failed to assign courier. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="courierName" className="mb-1 block text-xs font-semibold">
          Courier Name
        </label>
        <input
          id="courierName"
          name="name"
          type="text"
          defaultValue={currentCourier?.name}
          required
          className="field w-full text-sm"
          placeholder="e.g., John Doe"
        />
      </div>

      <div>
        <label htmlFor="courierPhone" className="mb-1 block text-xs font-semibold">
          Phone Number
        </label>
        <input
          id="courierPhone"
          name="phone"
          type="tel"
          defaultValue={currentCourier?.phone}
          required
          className="field w-full text-sm"
          placeholder="e.g., 08012345678"
        />
      </div>

      <div>
        <label htmlFor="courierVehicle" className="mb-1 block text-xs font-semibold">
          Vehicle (Optional)
        </label>
        <input
          id="courierVehicle"
          name="vehicle"
          type="text"
          defaultValue={currentCourier?.vehicle}
          className="field w-full text-sm"
          placeholder="e.g., Motorcycle, Van, etc."
        />
      </div>

      {error && <p className="text-sm text-sale">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-sm bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-night disabled:opacity-50"
      >
        {isSubmitting ? 'Assigning...' : currentCourier ? 'Update Courier' : 'Assign Courier'}
      </button>
    </form>
  );
}
