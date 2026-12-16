'use client';

import { createContext, useContext, useMemo } from 'react';
import type { Locale } from '@/lib/locale';
import { MESSAGES, interpolate, type Messages } from './messages';

interface I18nValue {
  locale: Locale;
  m: Messages;
  t: typeof interpolate;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, m: MESSAGES[locale], t: interpolate }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n precisa estar dentro de <I18nProvider>');
  return ctx;
}
