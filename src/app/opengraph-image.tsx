import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';

export const alt = "FOLSY — Nigeria's Online Fashion Store";
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#0b0f26',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          padding: '0 80px',
        }}
      >
        <div
          style={{
            fontSize: 120,
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: '-4px',
          }}
        >
          FOLSY
        </div>
        <div
          style={{
            fontSize: 36,
            color: 'rgba(255,255,255,0.80)',
          }}
        >
          Nigeria&apos;s Online Fashion Store
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 48,
            fontSize: 24,
            color: 'rgba(255,255,255,0.50)',
          }}
        >
          folsylimited.com
        </div>
      </div>
    ),
    { ...size },
  );
}
