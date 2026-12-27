'use client';
import { useEffect, useState } from 'react';

export default function PaymentFailedAnimation() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 2500);
    const hideTimer = setTimeout(() => setVisible(false), 3000);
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
      <style>{`
        @keyframes draw-x {
          from { stroke-dashoffset: 100; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.5); }
          50%       { box-shadow: 0 0 0 24px rgba(239,68,68,0); }
        }
        @keyframes pop-in {
          0%   { transform: scale(0); opacity: 0; }
          70%  { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      <div
        style={{animation: 'pop-in 0.5s ease forwards, pulse-glow 1.2s ease 0.5s infinite',
          borderRadius: '50%',
          marginBottom: 24,}}
      >
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill="#dc2626" />
          <line
            x1="30" y1="30" x2="70" y2="70"
            stroke="white" strokeWidth="7" strokeLinecap="round"
            strokeDasharray="100" strokeDashoffset="100"
            style={{animation: 'draw-x 0.4s ease 0.3s forwards'}}
          />
          <line
            x1="70" y1="30" x2="30" y2="70"
            stroke="white" strokeWidth="7" strokeLinecap="round"
            strokeDasharray="100" strokeDashoffset="100"
            style={{animation: 'draw-x 0.4s ease 0.5s forwards'}}
          />
        </svg>
      </div>

      <p style={{color: '#fff', fontSize: 26, fontWeight: 700, margin: '0 0 10px'}}>Payment unsuccessful</p>
      <p style={{color: '#fca5a5', fontSize: 15, textAlign: 'center', maxWidth: 300, lineHeight: 1.5}}>
        Nothing has been charged. Your items are still reserved.
      </p>
    </div>
  );
}
