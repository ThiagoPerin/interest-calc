/** Idiomas suportados. A moeda acompanha o idioma (decisão do cliente). */
export const LOCALES = ['pt', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'pt';

export const LOCALE_CONFIG: Record<Locale, { intl: string; htmlLang: string; currency: string; currencySymbol: string }> = {
  pt: { intl: 'pt-BR', htmlLang: 'pt-BR', currency: 'BRL', currencySymbol: 'R$' },
  en: { intl: 'en-US', htmlLang: 'en', currency: 'USD', currencySymbol: '$' },
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
