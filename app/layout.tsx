import './globals.css';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/nova/theme-provider';
import { LocaleProvider } from '@/components/nova/i18n/locale-provider';
import { Toaster } from '@/components/ui/sonner';
import { getServerLocale } from '@/lib/i18n-server';
import { LOCALE_META } from '@/lib/i18n';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ERNEXIA — Discover. Connect. Grow.',
    template: '%s · ERNEXIA',
  },
  description:
    "ERNEXIA is Cameroon's luminous business, product and service discovery network — connecting every region to verified sellers through direct WhatsApp contact.",
  keywords: [
    'Cameroon business directory',
    'Cameroon products',
    'Cameroon services',
    'Douala businesses',
    'Yaoundé businesses',
    'ERNEXIA',
    'WhatsApp business Cameroon',
  ],
  applicationName: 'ERNEXIA',
  manifest: '/manifest.json',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
    shortcut: '/logo.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'ERNEXIA',
    title: 'ERNEXIA — Discover. Connect. Grow.',
    description:
      "Cameroon's business universe in one signal. Discover businesses, products and services across all 10 regions.",
    images: [{ url: '/logo.png', width: 1200, height: 630, alt: 'ERNEXIA' }],
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ERNEXIA — Discover. Connect. Grow.',
    description: "Cameroon's business universe in one signal.",
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  themeColor: '#04060f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = getServerLocale();

  return (
    <html lang={LOCALE_META[locale].htmlLang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=Sora:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="nova-page nova-grain min-h-screen antialiased">
        <ThemeProvider>
          <LocaleProvider initialLocale={locale}>
            {children}
            <Toaster position="top-center" richColors closeButton />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
