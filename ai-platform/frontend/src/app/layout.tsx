import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'TechGeekStudio AI — Multi-Model AI Platform',
  description: 'Intelligent AI platform that routes your requests to GPT-4o, Claude, and Gemini automatically.',
  openGraph: {
    title: 'TechGeekStudio AI',
    description: 'The smartest AI platform for developers, marketers, and creators.',
    siteName: 'TechGeekStudio AI',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
