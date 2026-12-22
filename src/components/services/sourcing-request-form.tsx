'use client';

import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useActionState, useState } from 'react';
import { submitSourcingRequest } from '@/app/actions/sourcing';
import { User } from 'better-auth';
import { LoaderIcon } from 'lucide-react';

type Props = {
  user?: User | null;
};

const categories = [
  { value: 'clothing', label: 'Clothing & Fashion' },
  { value: 'general_merchandise', label: 'General Merchandise' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'electricals', label: 'Electrical Equipment' },
  { value: 'importation', label: 'Import Services' },
  { value: 'exportation', label: 'Export Services' },
  { value: 'contracts', label: 'Contracts & Procurement' },
  { value: 'supplies', label: 'Supplies' },
  { value: 'vehicles', label: 'Vehicle Importation' },
  { value: 'other', label: 'Other' },
];

export function SourcingRequestForm({ user }: Props) {
  const [state, action, pending] = useActionState(submitSourcingRequest, null);
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <Card className="p-6">
      <form action={action} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              name="name"
              defaultValue={user?.name ?? ''}
              required
              placeholder="Segun Oluwole"
            />
            {state?.errors?.name && (
              <p className="mt-1 text-sm text-destructive">{state.errors.name}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={user?.email ?? ''}
              required
              placeholder="segun@example.com"
            />
            {state?.errors?.email && (
              <p className="mt-1 text-sm text-destructive">{state.errors.email}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="phone">Phone Number (WhatsApp) *</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="08039684563"
          />
          {state?.errors?.phone && (
            <p className="mt-1 text-sm text-destructive">{state.errors.phone}</p>
          )}
        </div>

        <div>
          <Label htmlFor="category">Service Category *</Label>
          <Select name="category" value={selectedCategory} onValueChange={setSelectedCategory} required>
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {state?.errors?.category && (
            <p className="mt-1 text-sm text-destructive">{state.errors.category}</p>
          )}
        </div>

        <div>
          <Label htmlFor="title">Request Title *</Label>
          <Input
            id="title"
            name="title"
            required
            placeholder="e.g., Import 2020 Toyota Camry"
            maxLength={200}
          />
          {state?.errors?.title && (
            <p className="mt-1 text-sm text-destructive">{state.errors.title}</p>
          )}
        </div>

        <div>
          <Label htmlFor="description">Detailed Description *</Label>
          <Textarea
            id="description"
            name="description"
            rows={6}
            required
            placeholder="Provide detailed information about what you need: specifications, quantity, quality requirements, intended use, etc."
            className="resize-none"
          />
          {state?.errors?.description && (
            <p className="mt-1 text-sm text-destructive">{state.errors.description}</p>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="quantity">Quantity / Volume</Label>
            <Input
              id="quantity"
              name="quantity"
              placeholder="e.g., 1 unit, 500 pieces, 10 containers"
            />
            {state?.errors?.quantity && (
              <p className="mt-1 text-sm text-destructive">{state.errors.quantity}</p>
            )}
          </div>

          <div>
            <Label htmlFor="timeline">Preferred Timeline</Label>
            <Input
              id="timeline"
              name="timeline"
              placeholder="e.g., Within 2 months, ASAP"
            />
            {state?.errors?.timeline && (
              <p className="mt-1 text-sm text-destructive">{state.errors.timeline}</p>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="budgetMin">Minimum Budget (₦)</Label>
            <Input
              id="budgetMin"
              name="budgetMin"
              type="number"
              min="0"
              step="1000"
              placeholder="1000000"
            />
            {state?.errors?.budgetMin && (
              <p className="mt-1 text-sm text-destructive">{state.errors.budgetMin}</p>
            )}
          </div>

          <div>
            <Label htmlFor="budgetMax">Maximum Budget (₦)</Label>
            <Input
              id="budgetMax"
              name="budgetMax"
              type="number"
              min="0"
              step="1000"
              placeholder="5000000"
            />
            {state?.errors?.budgetMax && (
              <p className="mt-1 text-sm text-destructive">{state.errors.budgetMax}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="deliveryLocation">Delivery Location</Label>
          <Input
            id="deliveryLocation"
            name="deliveryLocation"
            placeholder="e.g., Lagos, Abuja, Port Harcourt"
          />
          {state?.errors?.deliveryLocation && (
            <p className="mt-1 text-sm text-destructive">{state.errors.deliveryLocation}</p>
          )}
        </div>

        {state?.success && (
          <div className="rounded-lg bg-green-50 p-4 text-green-800">
            <p className="font-semibold">Request submitted successfully!</p>
            <p className="mt-1 text-sm">
              Your request number is <strong>{state.requestNumber}</strong>. We&apos;ll review your
              request and send you a quote within 24-48 hours.
            </p>
            {state.accessLink && (
              <p className="mt-2 text-sm">
                <a href={state.accessLink} className="underline">
                  View your request
                </a>
              </p>
            )}
          </div>
        )}

        {state?.error && (
          <div className="rounded-lg bg-red-50 p-4 text-red-800">
            <p className="font-semibold">Error</p>
            <p className="text-sm">{state.error}</p>
          </div>
        )}

        <div className="flex justify-end gap-4">
          <ButtonLink href="/services" variant="outline">Cancel</ButtonLink>
          <Button type="submit" disabled={pending}>
            {pending && <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />}
            Submit Request
          </Button>
        </div>
      </form>
    </Card>
  );
}
