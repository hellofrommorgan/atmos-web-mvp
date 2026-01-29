import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Atmos Spatial Mix',
  description: 'AI-powered ambient music generation for restaurants and cafés',
  manifest: '/manifest.json',
  themeColor: '#0b0e13',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Atmos',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-touch-fullscreen': 'yes',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className="h-full relative overflow-x-hidden text-atmos-text antialiased">
        <Providers>
          {/* Clean background - focus on the interface */}
          <div className="fixed inset-0 z-0 bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900" />

          {/* Main content */}
          <div className="relative z-10">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
