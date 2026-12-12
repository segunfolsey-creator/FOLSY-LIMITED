'use client';

import { Button } from '@/components/ui/button';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-sm border border-line bg-paper p-8">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm text-ink-soft">{error.message || 'The request failed.'}{error.digest && ` (ref ${error.digest})`}</p>
      <Button className="mt-6" onClick={reset}>Try again</Button>
    </div>
  );
}
