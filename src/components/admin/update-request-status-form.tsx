'use client';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useActionState, useState } from 'react';
import { updateRequestStatus } from '@/app/actions/admin-sourcing';
import { LoaderIcon } from 'lucide-react';

type Props = {
  requestId: string;
  currentStatus: string;
};

const statusOptions = [
  { value: 'pending', label: 'Pending Review' },
  { value: 'reviewing', label: 'Under Review' },
  { value: 'quoted', label: 'Quote Provided' },
  { value: 'negotiating', label: 'In Negotiation' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function UpdateRequestStatusForm({ requestId, currentStatus }: Props) {
  const [state, action, pending] = useActionState(updateRequestStatus, null);
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="requestId" value={requestId} />

      <div>
        <Label htmlFor="status">Status</Label>
        <Select name="status" value={selectedStatus} onValueChange={setSelectedStatus} required>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state?.errors?.status && (
          <p className="mt-1 text-sm text-destructive">{state.errors.status}</p>
        )}
      </div>

      <div>
        <Label htmlFor="adminNotes">Admin Notes (Internal)</Label>
        <Textarea
          id="adminNotes"
          name="adminNotes"
          rows={3}
          placeholder="Internal notes about this request..."
          className="resize-none"
        />
        {state?.errors?.adminNotes && (
          <p className="mt-1 text-sm text-destructive">{state.errors.adminNotes}</p>
        )}
      </div>

      {state?.success && (
        <div className="rounded-lg bg-green-50 p-4 text-green-800">
          <p className="text-sm font-semibold">Status updated successfully!</p>
        </div>
      )}

      {state?.error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-800">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{state.error}</p>
        </div>
      )}

      <Button type="submit" disabled={pending}>
        {pending && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
        Update Status
      </Button>
    </form>
  );
}
