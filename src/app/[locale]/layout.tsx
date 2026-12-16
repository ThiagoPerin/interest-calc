import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { AppShell } from '@/components/layout/AppShell';
import { I18nProvider } from '@/i18n/I18nProvider';
import { InputsProvider } from '@/state/InputsProvider';
import { LOCALES, LOCALE_CONFIG, isLocale } from '@/lib/locale';
import '../globals.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F5F7' },
    { media: '(prefers-color-scheme: dark)', color: '#0E0A1A' },
  ],
  colorScheme: 'light dark',
};

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={LOCALE_CONFIG[locale].htmlLang}>
      <body>
        <I18nProvider locale={locale}>
          <InputsProvider>
            <AppShell>{children}</AppShell>
          </InputsProvider>
        </I18nProvider>
        <Analytics />
      </body>
    </html>
  );
}
