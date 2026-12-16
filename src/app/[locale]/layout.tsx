import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import '../globals.css';

const LOCALES = ['pt', 'en'] as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'Interest Calc',
  description: 'Compound interest calculator',
  icons: { icon: '/favicon.ico' },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(LOCALES as readonly string[]).includes(locale)) notFound();
  return (
    <html lang={locale === 'pt' ? 'pt-BR' : 'en'}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
