import type { Metadata, Viewport } from 'next';
import { Navbar } from '@/components/Navbar';
import { PWAInstallPrompt } from '@/components/PWAInstallPrompt';
import { PWARegistrar } from '@/components/PWARegistrar';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClavAI — Facial Analysis',
  description:
    'Real-time facial proportion analysis with anthropometric ratios. 100% on-device, no data leaves your phone.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ClavAI',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-4">{children}</main>
        <PWAInstallPrompt />
        <PWARegistrar />
      </body>
    </html>
  );
}
