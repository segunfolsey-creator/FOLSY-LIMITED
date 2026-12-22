'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useActionState } from 'react';
import { createQuote } from '@/app/actions/admin-sourcing';
import { LoaderIcon } from 'lucide-react';

type Props = {
  requestId: string;
};

export function QuoteForm({ requestId }: Props) {
  const [state, action, pending] = useActionState(createQuote, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="requestId" value={requestId} />

      <div>
        <Label htmlFor="quotedPrice">Quoted Price (₦) *</Label>
        <Input
          id="quotedPrice"
          name="quotedPrice"
          type="number"
          min="0"
          step="1000"
          required
          placeholder="5000000"
        />
        {state?.errors?.quotedPrice && (
          <p className="mt-1 text-sm text-destructive">{state.errors.quotedPrice}</p>
        )}
      </div>

      <div>
        <Label htmlFor="breakdown">Price Breakdown</Label>
        <Textarea
          id="breakdown"
          name="breakdown"
          rows={4}
          placeholder="Item cost: ₦3,000,000&#10;Shipping: ₦1,500,000&#10;Customs & Duties: ₦500,000"
          className="resize-none"
        />
        {state?.errors?.breakdown && (
          <p className="mt-1 text-sm text-destructive">{state.errors.breakdown}</p>
        )}
      </div>

      <div>
        <Label htmlFor="terms">Terms & Conditions</Label>
        <Textarea
          id="terms"
          name="terms"
          rows={4}
          placeholder="50% deposit required upfront&#10;Balance on delivery&#10;Warranty: 12 months"
          className="resize-none"
        />
        {state?.errors?.terms && (
          <p className="mt-1 text-sm text-destructive">{state.errors.terms}</p>
        )}
      </div>

      <div>
        <Label htmlFor="deliveryTimeline">Delivery Timeline</Label>
        <Input
          id="deliveryTimeline"
          name="deliveryTimeline"
          placeholder="6-8 weeks from deposit"
        />
        {state?.errors?.deliveryTimeline && (
          <p className="mt-1 text-sm text-destructive">{state.errors.deliveryTimeline}</p>
        )}
      </div>

      <div>
        <Label htmlFor="validUntil">Quote Valid Until</Label>
        <Input id="validUntil" name="validUntil" type="date" />
        {state?.errors?.validUntil && (
          <p className="mt-1 text-sm text-destructive">{state.errors.validUntil}</p>
        )}
      </div>

      {state?.success && (
        <div className="rounded-lg bg-green-50 p-4 text-green-800">
          <p className="font-semibold">Quote submitted successfully!</p>
          <p className="text-sm">The client will be notified via email.</p>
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
        Submit Quote
      </Button>
    </form>
  );
}
