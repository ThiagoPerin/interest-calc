import type { Metadata } from 'next';
import { SectionView } from '@/components/sections/SectionView';
import { buildMetadata } from '@/i18n/metadata';
import { isLocale } from '@/lib/locale';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata(locale, 'calculator') : {};
}

export default function CalculatorPage() {
  return <SectionView section="calculator" />;
}
