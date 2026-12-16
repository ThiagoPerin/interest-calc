import type { Metadata } from 'next';
import { LOCALES, LOCALE_CONFIG, type Locale } from '@/lib/locale';
import { MESSAGES } from './messages';
import { sectionHref, type SectionId } from './routes';

/** Título, descrição e alternates (hreflang) de cada rota. */
export function buildMetadata(locale: Locale, section: SectionId): Metadata {
  const m = MESSAGES[locale];
  const s = m.sections[section];
  const title = section === 'calculator' ? `${m.app.name} · ${s.title}` : `${s.title} · ${m.app.name}`;
  return {
    title,
    description: section === 'calculator' ? m.app.description : `${'questionStatic' in s ? s.questionStatic : s.question} ${m.app.description}`,
    alternates: {
      canonical: sectionHref(locale, section),
      languages: Object.fromEntries(LOCALES.map((l) => [LOCALE_CONFIG[l].htmlLang, sectionHref(l, section)])),
    },
    openGraph: { title, locale: LOCALE_CONFIG[locale].intl.replace('-', '_'), type: 'website' },
  };
}
