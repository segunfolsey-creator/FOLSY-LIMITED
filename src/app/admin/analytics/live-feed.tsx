'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

type Event = {
  id: string;
  eventType: string;
  path: string | null;
  productId: string | null;
  country: string | null;
  city: string | null;
  ip: string | null;
  sessionId: string;
  createdAt: string;
  metadata: unknown;
};

export function AnalyticsLiveFeed({ events }: { events: Event[] }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), 30_000);
    return () => clearInterval(id);
  }, [router]);

  return (
    <div>
      <h2 className="mb-3 text-lg font-bold">Live event feed <span className="text-xs font-normal text-ink-soft">(auto-refreshes every 30 s)</span></h2>
      <div className="overflow-x-auto rounded-sm border border-line bg-paper">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Event</th>
              <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Path / details</th>
              <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Country / city</th>
              <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">IP</th>
              <th className="px-4 py-2.5 text-left font-semibold text-ink-soft">Session</th>
              <th className="px-4 py-2.5 text-right font-semibold text-ink-soft">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {events.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-2.5 font-medium">{e.eventType}</td>
                <td className="px-4 py-2.5 text-ink-soft">
                  {e.path ?? (e.metadata ? JSON.stringify(e.metadata).slice(0, 60) : '—')}
                </td>
                <td className="px-4 py-2.5">{[e.country, e.city].filter(Boolean).join(', ') || '—'}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-faint">{e.ip ?? '—'}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-faint">{e.sessionId.slice(0, 8)}&hellip;</td>
                <td className="px-4 py-2.5 text-right tabular text-xs text-ink-soft">
                  {new Date(e.createdAt).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', second: '2-digit' as const })}
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-soft">No events yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
