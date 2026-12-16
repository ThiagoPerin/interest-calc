import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SectionView } from '@/components/sections/SectionView';
import { buildMetadata } from '@/i18n/metadata';
import { SECTIONS, SECTION_SLUGS, sectionFromSlug } from '@/i18n/routes';
import { isLocale } from '@/lib/locale';

export const dynamicParams = false;

/** /pt/meta, /pt/renda, /pt/comparar, /en/goal, /en/income, /en/compare (pré-renderizadas). */
export function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return [];
  const slugs = SECTION_SLUGS[params.locale];
  return SECTIONS.filter((s) => slugs[s] !== '').map((s) => ({ section: slugs[s] }));
}

async function resolve(params: PageProps<'/[locale]/[section]'>['params']) {
  const { locale, section: slug } = await params;
  if (!isLocale(locale)) return null;
  const section = sectionFromSlug(locale, slug);
  return section ? { locale, section } : null;
}

export async function generateMetadata({ params }: PageProps<'/[locale]/[section]'>): Promise<Metadata> {
  const r = await resolve(params);
  return r ? buildMetadata(r.locale, r.section) : {};
}

export default async function SectionPage({ params }: PageProps<'/[locale]/[section]'>) {
  const r = await resolve(params);
  if (!r) notFound();
  return <SectionView section={r.section} />;
}
