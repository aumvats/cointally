import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ToastProvider } from '@/components/ui/Toast';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'CoinTally — Crypto Income Tracker',
    template: '%s | CoinTally',
  },
  description:
    'Turn crypto payments into tax-ready income reports. Track cryptocurrency income with accurate historical pricing in your local currency.',
  keywords: [
    'crypto income tracker',
    'cryptocurrency tax report',
    'bitcoin income',
    'ethereum payments',
    'crypto freelancer',
    'crypto tax',
    'crypto to fiat',
    'historical crypto price',
  ],
  openGraph: {
    title: 'CoinTally — Crypto Income Tracker',
    description:
      'Turn crypto payments into tax-ready income reports. Accurate historical pricing in your local currency.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CoinTally — Crypto Income Tracker',
    description:
      'Turn crypto payments into tax-ready income reports. Accurate historical pricing in your local currency.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
