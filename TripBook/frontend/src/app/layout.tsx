import type { Metadata } from 'next';
import './globals.css';
import { ToastViewport } from '@/components/ToastViewport';

export const metadata: Metadata = {
  title: 'MemoryBook AI — Turn Your Travel Memories Into Coffee Table Books',
  description:
    'Upload your vacation photos and let AI transform them into stunning heirloom travel books delivered to your doorstep.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Raleway:wght@400;500;600;700&family=Red+Hat+Mono:wght@500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body min-h-screen flex flex-col">
        <main className="flex-1">{children}</main>
        <ToastViewport />
      </body>
    </html>
  );
}
