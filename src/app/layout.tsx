import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { SmoothScrollProvider } from '@/components/ui/SmoothScroll';
import { Preloader } from '@/components/ui/Preloader';
import { CanvasLayers } from '@/components/layout/CanvasLayers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getSiteUrl, isProductionUrlConfigured } from '@/lib/site';
import './globals.scss';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const siteUrl = getSiteUrl();
const siteTitle = 'Siddharth Vishwakarma — Creative Developer & Automation Builder';
const siteDescription =
  "Portfolio of Siddharth Vishwakarma, Backed by years of experience, I design immersive digital spaces that strengthen your online presence. Let's work together to shape the future of digital interaction.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  ...(isProductionUrlConfigured() ? { alternates: { canonical: '/' } } : {}),
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: isProductionUrlConfigured() ? siteUrl : undefined,
    siteName: 'Siddharth Vishwakarma',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f0f4f1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <SmoothScrollProvider>
          <Preloader />

          {/* Layer 1 (3D Background) & Layer 3 (Fluid Simulation Overlay) */}
          <CanvasLayers />
          <div className="film-grain" aria-hidden="true" />

          {/* Layer 4 (Fixed Header) */}
          <Header />

          {/* Layer 2 (Main Scrollable Content) */}
          <div className="layer-content">
            {children}
            <Footer />
          </div>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
