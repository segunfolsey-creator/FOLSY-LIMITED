'use client';

import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';

export default function ShopError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="container-x grid min-h-[60vh] place-items-center pt-10 text-center">
      <div>
        <h1 className="text-3xl font-bold font-semiwide">This page didn’t load</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">Your bag is safe. Try again, and if it keeps happening, contact us{error.digest ? ` with code ${error.digest}` : ''}.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <ButtonLink href="/" variant="outline">Home</ButtonLink>
        </div>
      </div>
    </div>
  );
}
