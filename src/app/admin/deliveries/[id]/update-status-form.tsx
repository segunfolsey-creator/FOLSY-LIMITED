'use client';

import { useState } from 'react';
import { updateStatusAction } from './actions';

const DELIVERY_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed' },
];

export function UpdateStatusForm({
  deliveryId,
  currentStatus,
}: {
  deliveryId: string;
  currentStatus: string;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const result = await updateStatusAction(deliveryId, {
      status: formData.get('status') as string,
      notes: (formData.get('notes') as string) || undefined,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setError('Failed to update status. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="status" className="mb-1 block text-xs font-semibold">
          Update Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={currentStatus}
          required
          className="field w-full text-sm"
        >
          {DELIVERY_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block text-xs font-semibold">
          Notes (Optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className="field w-full text-sm"
          placeholder="Add any notes about this status update..."
        />
      </div>

      {error && <p className="text-sm text-sale">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-sm bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-night disabled:opacity-50"
      >
        {isSubmitting ? 'Updating...' : 'Update Status'}
      </button>
    </form>
  );
}
