'use client';

import { useEffect, useState } from 'react';
import { useHydrated } from '@/lib/use-stored-list';
import { cn } from '@/lib/format';

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
const pad = (n: number) => String(n).padStart(2, '0');

export function Countdown({ endsAt, className, boxClassName }: { endsAt: string | Date; className?: string; boxClassName?: string }) {
  const end = new Date(endsAt).getTime();
  const hydrated = useHydrated();
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  // Show digits only after hydration so server and client markup match.
  const now = hydrated ? clock : null;
  const { h, m, s } = parts(now === null ? 0 : end - now);
  const label = now === null ? 'Loading time left' : `${h} hours ${m} minutes ${s} seconds left`;
  return (
    <span className={cn('inline-flex items-center gap-1 tabular', className)} role="timer" aria-label={label}>
      {[h, m, s].map((v, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className={cn('min-w-[2.1em] rounded-xs bg-night px-1.5 py-1 text-center font-bold text-danfo', boxClassName)} aria-hidden>
            {now === null ? '--' : pad(v)}
          </span>
          {i < 2 && <span aria-hidden className="font-bold">:</span>}
        </span>
      ))}
    </span>
  );
}
