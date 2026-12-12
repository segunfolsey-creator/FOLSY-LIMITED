'use client';

import { useState } from 'react';
import { formatNaira } from '@/lib/format';

type Point = { day: string; revenue: number; orders: number };

const fmtDay = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short' });
const compact = new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 });

/** Single-series daily revenue bars: one hue, thin rounded bars, hover tooltip, table for screen readers. */
export function RevenueChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720;
  const H = 220;
  const pad = { top: 12, right: 8, bottom: 26, left: 44 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;
  const max = Math.max(...data.map((d) => d.revenue), 1);
  const niceMax = (() => {
    const p = 10 ** Math.floor(Math.log10(max));
    return Math.ceil(max / p) * p;
  })();
  const slot = innerW / data.length;
  const barW = Math.max(2, slot - 2); // 2px gap between bars
  const ticks = [0, niceMax / 2, niceMax];
  const h = hover !== null ? data[hover] : null;

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily revenue, last 30 days" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => {
          const y = pad.top + innerH - (t / niceMax) * innerH;
          return (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="var(--color-line)" strokeWidth={1} />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize={11} fill="var(--color-ink-faint)">
                {t === 0 ? '0' : `₦${compact.format(t)}`}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const bh = (d.revenue / niceMax) * innerH;
          const x = pad.left + i * slot + 1;
          const y = pad.top + innerH - bh;
          const r = Math.min(4, barW / 2, bh);
          return (
            <g key={d.day}>
              {bh > 0 && (
                <path
                  d={`M${x},${pad.top + innerH} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${pad.top + innerH} Z`}
                  fill="var(--color-adire)"
                  opacity={hover === null || hover === i ? 1 : 0.45}
                />
              )}
              {/* Hit target larger than the mark */}
              <rect x={pad.left + i * slot} y={pad.top} width={slot} height={innerH} fill="transparent" onMouseEnter={() => setHover(i)} />
              {(i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)) && (
                <text x={x + barW / 2} y={H - 6} textAnchor="middle" fontSize={11} fill="var(--color-ink-faint)">
                  {fmtDay.format(new Date(d.day))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {h && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xs border border-line bg-paper px-3 py-2 text-xs shadow-pop"
          style={{ left: `${((pad.left + hover * slot + slot / 2) / W) * 100}%` }}
        >
          <p className="font-semibold">{fmtDay.format(new Date(h.day))}</p>
          <p className="tabular">{formatNaira(h.revenue)}</p>
          <p className="text-ink-soft tabular">{h.orders} orders</p>
        </div>
      )}
      <table className="sr-only">
        <caption>Daily revenue</caption>
        <thead><tr><th>Day</th><th>Revenue</th><th>Orders</th></tr></thead>
        <tbody>
          {data.map((d) => <tr key={d.day}><td>{d.day}</td><td>{d.revenue}</td><td>{d.orders}</td></tr>)}
        </tbody>
      </table>
    </figure>
  );
}
