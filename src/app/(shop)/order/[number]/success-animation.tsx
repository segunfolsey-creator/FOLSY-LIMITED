'use client';
import { useEffect, useState } from 'react';

export default function SuccessAnimation({ orderNumber }: { orderNumber: string }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 2000);
    const hideTimer = setTimeout(() => setVisible(false), 2500);
    return () => { clearTimeout(fadeTimer); clearTimeout(hideTimer); };
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(14,19,48,0.92)',
        transition: 'opacity 0.5s ease',
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? 'none' : 'auto',}}
    >
      {/* Confetti dots — 12 dots animating outward */}
      <style>{`
        @keyframes confetti-fly {
          0%   { transform: translate(0,0) scale(1); opacity: 1; }
          100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
        }
        @keyframes draw-check {
          from { stroke-dashoffset: 100; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes pop-in {
          0%   { transform: scale(0); opacity: 0; }
          70%  { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .confetti-dot {
          position: absolute;
          width: 10px; height: 10px;
          border-radius: 50%;
          animation: confetti-fly 0.9s ease-out forwards;
        }
      `}</style>

      {/* Confetti dots */}
      {[
        { color: '#FFC21A', tx: '-120px', ty: '-80px',  delay: '0.1s' },
        { color: '#4ade80', tx: '130px',  ty: '-90px',  delay: '0.15s' },
        { color: '#FFC21A', tx: '-100px', ty: '110px',  delay: '0.2s' },
        { color: '#60a5fa', tx: '110px',  ty: '100px',  delay: '0.1s' },
        { color: '#f472b6', tx: '-150px', ty: '20px',   delay: '0.05s' },
        { color: '#a78bfa', tx: '150px',  ty: '30px',   delay: '0.2s' },
        { color: '#FFC21A', tx: '0px',    ty: '-140px', delay: '0.12s' },
        { color: '#4ade80', tx: '0px',    ty: '140px',  delay: '0.18s' },
        { color: '#60a5fa', tx: '-80px',  ty: '-130px', delay: '0.08s' },
        { color: '#f472b6', tx: '80px',   ty: '-125px', delay: '0.22s' },
        { color: '#a78bfa', tx: '-90px',  ty: '130px',  delay: '0.16s' },
        { color: '#FFC21A', tx: '95px',   ty: '120px',  delay: '0.07s' },
      ].map((dot, i) => (
        <span
          key={i}
          className="confetti-dot"
          style={{
            background: dot.color,
            '--tx': dot.tx,
            '--ty': dot.ty,
            animationDelay: dot.delay,
          } as React.CSSProperties}
        />
      ))}

      {/* Green circle with animated checkmark */}
      <div style={{animation: 'pop-in 0.5s ease forwards', marginBottom: 24}}>
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="#16a34a" />
          <polyline
            points="28,52 44,68 72,34"
            fill="none"
            stroke="white"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="100"
            strokeDashoffset="100"
            style={{animation: 'draw-check 0.5s ease 0.3s forwards'}}
          />
        </svg>
      </div>

      <p style={{color: '#fff', fontSize: 28, fontWeight: 700, margin: '0 0 8px'}}>Payment confirmed!</p>
      <p style={{color: '#FFC21A', fontSize: 16, fontWeight: 500}}>Order #{orderNumber}</p>
    </div>
  );
}
