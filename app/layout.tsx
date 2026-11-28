import type { Metadata } from 'next';
import { Sora, Inter } from 'next/font/google';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/components/providers/FirebaseProvider';

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LakNexus — Enterprise Software Engineering & Digital Solutions',
  description:
    'LakNexus corporate platform, dynamic Page Builder CMS, portfolio showcase, proprietary solutions hub, and enquiry intake CRM.',
  openGraph: {
    title: 'LakNexus — Enterprise Software Engineering & Digital Solutions',
    description:
      'LakNexus corporate platform, dynamic Page Builder CMS, portfolio showcase, proprietary solutions hub, and enquiry intake CRM.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LakNexus — Enterprise Software Engineering & Digital Solutions',
    description:
      'LakNexus corporate platform, dynamic Page Builder CMS, portfolio showcase, proprietary solutions hub, and enquiry intake CRM.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${sora.variable} ${inter.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-surface-container-lowest text-on-surface font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container"
      >
        <ErrorBoundary>
          <FirebaseProvider>{children}</FirebaseProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
