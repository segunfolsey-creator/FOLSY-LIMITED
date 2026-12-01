'use client';

import React, { useEffect, useState, useRef } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  speedX: number;
  speedY: number;
  opacity: number;
  shape: 'circle' | 'rect' | 'star';
}

interface Props {
  onComplete: () => void;
}

const COLORS = [
  '#C0392B', '#E74C3C', '#F5A623', '#ffd080',
  '#ffffff', '#922B21', '#d4901d', '#ffeaea',
];

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id:       i,
    x:        randomBetween(5, 95),
    y:        randomBetween(-20, -5),
    size:     randomBetween(6, 14),
    color:    COLORS[Math.floor(Math.random() * COLORS.length)],
    rotation: randomBetween(0, 360),
    speedX:   randomBetween(-2.5, 2.5),
    speedY:   randomBetween(2, 6),
    opacity:  1,
    shape:    (['circle', 'rect', 'star'] as const)[Math.floor(Math.random() * 3)],
  }));
}

export const PaymentSuccessAnimation: React.FC<Props> = ({ onComplete }) => {
  const [phase, setPhase]         = useState<'enter' | 'hold' | 'exit'>('enter');
  const [particles, setParticles] = useState<Particle[]>(() => generateParticles(80));
  const [checkDone, setCheckDone] = useState(false);
  const rafRef  = useRef<number | null>(null);
  const tickRef = useRef(0);

  // Animate particles via requestAnimationFrame
  useEffect(() => {
    const animate = () => {
      tickRef.current++;
      setParticles(prev =>
        prev.map(p => ({
          ...p,
          x:        p.x + p.speedX * 0.4,
          y:        p.y + p.speedY * 0.4,
          rotation: p.rotation + p.speedX * 2,
          opacity:  p.y > 110 ? 0 : p.opacity,
          speedY:   p.speedY + 0.04,
        }))
      );
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);

  // Timing sequence
  useEffect(() => {
    const t1 = setTimeout(() => setCheckDone(true), 800);
    const t2 = setTimeout(() => setPhase('exit'), 3000);
    const t3 = setTimeout(() => onComplete(), 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  const renderParticle = (p: Particle) => {
    const style: React.CSSProperties = {
      position:  'absolute',
      left:      `${p.x}%`,
      top:       `${p.y}%`,
      opacity:   p.opacity,
      transform: `rotate(${p.rotation}deg)`,
      pointerEvents: 'none',
    };

    if (p.shape === 'circle') {
      return (
        <div
          key={p.id}
          style={{
            ...style,
            width:        p.size,
            height:       p.size,
            borderRadius: '50%',
            background:   p.color,
          }}
        />
      );
    }
    if (p.shape === 'rect') {
      return (
        <div
          key={p.id}
          style={{
            ...style,
            width:      p.size * 0.6,
            height:     p.size * 1.4,
            background: p.color,
            borderRadius: 2,
          }}
        />
      );
    }
    // star shape via clip-path
    return (
      <div
        key={p.id}
        style={{
          ...style,
          width:      p.size,
          height:     p.size,
          background: p.color,
          clipPath:   'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
        }}
      />
    );
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden"
      style={{
        background:  'radial-gradient(ellipse at center, #2d0000 0%, #0a0000 70%)',
        opacity:      phase === 'exit' ? 0 : 1,
        transition:   phase === 'exit' ? 'opacity 0.6s ease' : 'opacity 0.3s ease',
      }}
    >
      {/* Confetti particles */}
      {particles.map(renderParticle)}

      {/* Glowing background rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div style={{
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(192,57,43,0.3) 0%, transparent 70%)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
      </div>

      {/* Main content */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6"
        style={{
          transform: phase === 'enter' ? 'scale(0.7)' : 'scale(1)',
          opacity:   phase === 'enter' ? 0 : 1,
          transition: 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s ease',
        }}
      >
        {/* Animated checkmark circle */}
        <div className="relative mb-6">
          {/* Outer glow ring */}
          <div style={{
            position: 'absolute', inset: -12, borderRadius: '50%',
            border: '2px solid rgba(245,166,35,0.4)',
            animation: 'spin 3s linear infinite',
          }} />
          <div style={{
            position: 'absolute', inset: -24, borderRadius: '50%',
            border: '1px solid rgba(192,57,43,0.3)',
            animation: 'spin 5s linear infinite reverse',
          }} />

          {/* Circle background */}
          <div style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'linear-gradient(135deg, #C0392B, #922B21)',
            boxShadow: '0 0 40px rgba(192,57,43,0.6), 0 0 80px rgba(192,57,43,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {/* SVG checkmark with stroke draw animation */}
            <svg width="52" height="52" viewBox="0 0 52 52">
              <circle
                cx="26" cy="26" r="24"
                fill="none"
                stroke="rgba(245,166,35,0.3)"
                strokeWidth="2"
              />
              <polyline
                points="14,26 22,34 38,18"
                fill="none"
                stroke="#F5A623"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray:  60,
                  strokeDashoffset: checkDone ? 0 : 60,
                  transition:       'stroke-dashoffset 0.6s cubic-bezier(0.65,0,0.35,1)',
                }}
              />
            </svg>
          </div>
        </div>

        {/* Text */}
        <h1
          className="font-heading text-3xl sm:text-4xl font-black text-white mb-2"
          style={{
            textShadow: '0 0 30px rgba(245,166,35,0.5)',
            transform:  checkDone ? 'translateY(0)' : 'translateY(12px)',
            opacity:    checkDone ? 1 : 0,
            transition: 'all 0.5s ease 0.3s',
          }}
        >
          Payment <span style={{ color: '#F5A623' }}>Confirmed!</span>
        </h1>

        <p
          className="text-white/70 text-sm sm:text-base mb-6"
          style={{
            transform:  checkDone ? 'translateY(0)' : 'translateY(10px)',
            opacity:    checkDone ? 1 : 0,
            transition: 'all 0.5s ease 0.5s',
          }}
        >
          Your order has been placed successfully 🎊
        </p>

        {/* Sparkle row */}
        <div
          className="flex items-center gap-3 text-2xl"
          style={{
            opacity:    checkDone ? 1 : 0,
            transition: 'opacity 0.5s ease 0.7s',
          }}
        >
          {['✨', '🎉', '👗', '👠', '🎉', '✨'].map((e, i) => (
            <span
              key={i}
              style={{
                display:   'inline-block',
                animation: `bounce-short 0.6s ease ${i * 0.1}s infinite alternate`,
              }}
            >
              {e}
            </span>
          ))}
        </div>

        {/* Amber shimmer bar */}
        <div
          className="mt-6 h-1 rounded-full overflow-hidden"
          style={{
            width:      200,
            background: 'rgba(255,255,255,0.1)',
            opacity:    checkDone ? 1 : 0,
            transition: 'opacity 0.5s ease 0.6s',
          }}
        >
          <div style={{
            height:     '100%',
            background: 'linear-gradient(90deg, transparent, #F5A623, transparent)',
            backgroundSize: '200% 100%',
            animation:  'shimmer 1.5s linear infinite',
          }} />
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
