'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0 }}>
        <div style={{ textAlign: 'center' }}>
          <h1>FOLSEY is having a moment</h1>
          <p>Please try again in a few seconds.</p>
          <button onClick={reset} style={{ padding: '12px 20px', background: '#1C3F94', color: '#fff', border: 0, borderRadius: 4, cursor: 'pointer' }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
