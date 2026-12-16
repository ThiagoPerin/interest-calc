import type { Locale } from '@/lib/locale';

export const SECTIONS = ['calculator', 'goal', 'income', 'compare'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Rotas por idioma e seção. A Calculadora é a raiz do idioma (/pt, /en). */
export const SECTION_SLUGS: Record<Locale, Record<SectionId, string>> = {
  pt: { calculator: '', goal: 'meta', income: 'renda', compare: 'comparar' },
  en: { calculator: '', goal: 'goal', income: 'income', compare: 'compare' },
};

export function sectionHref(locale: Locale, section: SectionId): string {
  const slug = SECTION_SLUGS[locale][section];
  return slug ? `/${locale}/${slug}` : `/${locale}`;
}

export function sectionFromSlug(locale: Locale, slug: string): SectionId | undefined {
  return SECTIONS.find((s) => SECTION_SLUGS[locale][s] === slug && slug !== '');
}

/** Seção da rota atual a partir do pathname ("/pt/meta" → "goal"). */
export function sectionFromPathname(locale: Locale, pathname: string): SectionId {
  const slug = pathname.split('/').filter(Boolean)[1] ?? '';
  return sectionFromSlug(locale, slug) ?? 'calculator';
}
