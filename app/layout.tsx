import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider } from '@/components/providers/FirebaseProvider';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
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
    <html lang="en" className={`dark ${spaceGrotesk.variable} ${inter.variable}`}>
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
