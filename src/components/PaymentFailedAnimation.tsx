'use client';

import React, { useEffect, useState, useRef } from 'react';

interface Props {
  onComplete: () => void;
  onRetry: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedY: number;
  drift: number;
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id:      i,
    x:       Math.random() * 100,
    y:       Math.random() * 100,
    size:    Math.random() * 3 + 1,
    opacity: Math.random() * 0.5 + 0.1,
    speedY:  Math.random() * 0.3 + 0.1,
    drift:   (Math.random() - 0.5) * 0.2,
  }));
}

export const PaymentFailedAnimation: React.FC<Props> = ({ onComplete, onRetry }) => {
  const [phase, setPhase]             = useState<'enter' | 'hold' | 'exit'>('enter');
  const [xDone, setXDone]             = useState(false);
  const [particles]                   = useState<Particle[]>(() => generateParticles(40));
  const [particlePos, setParticlePos] = useState<Particle[]>(() => generateParticles(40));
  const rafRef = useRef<number | null>(null);

  // Slow falling dust particles
  useEffect(() => {
    setParticlePos(particles);
    const animate = () => {
      setParticlePos(prev =>
        prev.map(p => ({
          ...p,
          y:    p.y > 105 ? -5 : p.y + p.speedY * 0.3,
          x:    p.x + p.drift * 0.1,
          opacity: p.opacity,
        }))
      );
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);

  // Timing sequence
  useEffect(() => {
    const t1 = setTimeout(() => setXDone(true), 700);
    const t2 = setTimeout(() => setPhase('exit'), 4500);
    const t3 = setTimeout(() => onComplete(), 5100);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden"
      style={{
        background:  'radial-gradient(ellipse at center, #1a0505 0%, #0a0000 70%)',
        opacity:      phase === 'exit' ? 0 : 1,
        transition:   phase === 'exit' ? 'opacity 0.6s ease' : 'opacity 0.3s ease',
      }}
    >
      {/* Floating dust particles */}
      {particlePos.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left:     `${p.x}%`,
            top:      `${p.y}%`,
            width:    p.size,
            height:   p.size,
            borderRadius: '50%',
            background: '#ef4444',
            opacity:  p.opacity * 0.4,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Subtle red glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div style={{
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(239,68,68,0.15) 0%, transparent 70%)',
        }} />
      </div>

      {/* Main content */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm mx-auto"
        style={{
          transform:  phase === 'enter' ? 'scale(0.7)' : 'scale(1)',
          opacity:    phase === 'enter' ? 0 : 1,
          transition: 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s ease',
        }}
      >
        {/* X mark circle */}
        <div className="relative mb-6">
          {/* Outer pulsing ring */}
          <div style={{
            position: 'absolute', inset: -10, borderRadius: '50%',
            border: '2px solid rgba(239,68,68,0.3)',
            animation: 'pulse 1.5s ease-in-out infinite',
          }} />
          <div style={{
            position: 'absolute', inset: -22, borderRadius: '50%',
            border: '1px solid rgba(239,68,68,0.15)',
          }} />

          {/* Circle */}
          <div style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'linear-gradient(135deg, #dc2626, #991b1b)',
            boxShadow: '0 0 40px rgba(239,68,68,0.5), 0 0 80px rgba(239,68,68,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {/* SVG X mark with stroke draw animation */}
            <svg width="52" height="52" viewBox="0 0 52 52">
              <line
                x1="16" y1="16" x2="36" y2="36"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  strokeDasharray:  30,
                  strokeDashoffset: xDone ? 0 : 30,
                  transition:       'stroke-dashoffset 0.35s cubic-bezier(0.65,0,0.35,1)',
                }}
              />
              <line
                x1="36" y1="16" x2="16" y2="36"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  strokeDasharray:  30,
                  strokeDashoffset: xDone ? 0 : 30,
                  transition:       'stroke-dashoffset 0.35s cubic-bezier(0.65,0,0.35,1) 0.2s',
                }}
              />
            </svg>
          </div>
        </div>

        {/* Text */}
        <h1
          className="font-heading text-3xl sm:text-4xl font-black text-white mb-3"
          style={{
            textShadow: '0 0 30px rgba(239,68,68,0.4)',
            transform:  xDone ? 'translateY(0)' : 'translateY(12px)',
            opacity:    xDone ? 1 : 0,
            transition: 'all 0.5s ease 0.3s',
          }}
        >
          Payment <span style={{ color: '#ef4444' }}>Declined</span>
        </h1>

        <p
          className="text-white/70 text-sm sm:text-base mb-2"
          style={{
            transform:  xDone ? 'translateY(0)' : 'translateY(10px)',
            opacity:    xDone ? 1 : 0,
            transition: 'all 0.5s ease 0.5s',
          }}
        >
          Your payment could not be processed.
        </p>

        <p
          className="text-white/50 text-xs mb-8"
          style={{
            transform:  xDone ? 'translateY(0)' : 'translateY(8px)',
            opacity:    xDone ? 1 : 0,
            transition: 'all 0.5s ease 0.6s',
          }}
        >
          Please check your card details and try again, or use a different payment method.
        </p>

        {/* Action buttons */}
        <div
          className="flex flex-col sm:flex-row gap-3 w-full"
          style={{
            opacity:    xDone ? 1 : 0,
            transform:  xDone ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.5s ease 0.8s',
          }}
        >
          <button
            onClick={() => { setPhase('exit'); setTimeout(onRetry, 300); }}
            className="flex-1 bg-white hover:bg-gray-100 text-[#1A1A1A] font-bold py-3 px-5 rounded-full transition-all text-sm active:scale-95"
          >
            Try Again
          </button>
          <button
            onClick={() => { setPhase('exit'); setTimeout(onComplete, 300); }}
            className="flex-1 border border-white/20 hover:border-white/40 text-white/70 hover:text-white font-semibold py-3 px-5 rounded-full transition-all text-sm active:scale-95"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};
