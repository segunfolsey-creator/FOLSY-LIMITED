import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import { Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { siteConfig } from '@/lib/config';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: ['fashion Nigeria', 'buy clothes online Nigeria', 'women fashion Lagos', 'men fashion Nigeria', 'kids clothing Nigeria', 'shoes Nigeria', 'bags accessories Nigeria', 'online shopping Nigeria', 'FOLSY', 'folsylimited'],
  authors: [{ name: 'FOLSY' }],
  creator: 'FOLSY',
  publisher: 'FOLSY',
  category: 'fashion',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  alternates: {
    canonical: siteConfig.url,
    languages: { 'en-NG': siteConfig.url },
  },
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    locale: 'en_NG',
    url: siteConfig.url,
  },
  twitter: { card: 'summary_large_image', site: '@toluraymon12193', creator: '@toluraymon12193' },
  formatDetection: { telephone: false },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0f26' },
  ],
  width: 'device-width',
  initialScale: 1,
};

// Applies the saved theme before paint so there is no flash.
const themeScript = `try{if(localStorage.getItem('fl_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only z-[60] rounded-sm bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to content
        </a>
        {children}
        <Analytics />
        <SpeedInsights />
        <Toaster position="bottom-center" toastOptions={{ classNames: { toast: '!rounded-sm !font-sans !border-line !shadow-pop', actionButton: '!bg-ink !text-paper' } }} />
      </body>
    </html>
  );
}
