import type { Metadata, Viewport } from 'next';
import './globals.css';
import { GoogleOAuthProvider } from '@react-oauth/google';

export const metadata: Metadata = {
  metadataBase: new URL('https://folseylimited.com'),
  title: 'Folsey Limited — Style. Elevated.',
  description:
    "Premium fashion for every occasion — women's clothing, men's clothing, shoes, bags and accessories. Shop Folsey Limited.",
  keywords: ['fashion', 'clothing', 'shoes', 'bags', 'accessories', 'Nigerian fashion', 'Folsey Limited', 'style'],
  authors: [{ name: 'Folsey Limited' }],
  creator: 'Folsey Limited',
  openGraph: {
    title: 'Folsey Limited — Style. Elevated.',
    description: "Premium fashion for every occasion — women's clothing, men's clothing, shoes, bags and accessories.",
    url: 'https://folseylimited.com',
    siteName: 'Folsey Limited',
    images: [{ url: '/images/logo.png', width: 800, height: 600, alt: 'Folsey Limited' }],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Folsey Limited — Style. Elevated.',
    description: "Premium fashion for every occasion — women's clothing, men's clothing, shoes, bags and accessories.",
    images: ['/images/logo.png'],
  },
  manifest: '/manifest.json',
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#C0392B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/images/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/images/logo.png" />
        {/* Fix deprecated apple-mobile-web-app-capable warning */}
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
          {children}
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
