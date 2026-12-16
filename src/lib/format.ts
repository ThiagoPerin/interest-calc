/**
 * Formatação única do app (corrige o bug 1: moeda misturada e função duplicada).
 * Tudo via Intl com o locale ativo; nunca exibe NaN/Infinity.
 */
import { LOCALE_CONFIG, type Locale } from './locale';

const DASH = '—';
const cache = new Map<string, Intl.NumberFormat>();

function nf(locale: Locale, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(LOCALE_CONFIG[locale].intl, options);
    cache.set(key, f);
  }
  return f;
}

/** Acima disso o valor completo deixa de ser legível: usa a forma compacta (regra 4.9 do escopo). */
export const COMPACT_THRESHOLD = 1e15;
/** Acima disso nem a forma compacta cabe: usa notação científica. */
const SCIENTIFIC_THRESHOLD = 1e18;

export interface CurrencyOptions {
  /** Exibe "+" em positivos (diferenças). */
  signed?: boolean;
}

/** Moeda completa com 2 casas: "R$ 1.234,56" / "$1,234.56". */
export function formatCurrency(value: number, locale: Locale, opts: CurrencyOptions = {}): string {
  if (!Number.isFinite(value)) return DASH;
  const base: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: LOCALE_CONFIG[locale].currency,
    signDisplay: opts.signed ? 'exceptZero' : 'auto',
  };
  const abs = Math.abs(value);
  if (abs >= SCIENTIFIC_THRESHOLD) {
    return nf(locale, { ...base, notation: 'scientific', maximumFractionDigits: 2 }).format(value);
  }
  if (abs >= COMPACT_THRESHOLD) {
    return nf(locale, { ...base, notation: 'compact', maximumFractionDigits: 1 }).format(value);
  }
  return nf(locale, { ...base, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

/** Moeda compacta (eixos, marcos): "R$ 1,2 mi" / "$1.2M". */
export function formatCompactCurrency(value: number, locale: Locale): string {
  if (!Number.isFinite(value)) return DASH;
  const base: Intl.NumberFormatOptions = { style: 'currency', currency: LOCALE_CONFIG[locale].currency };
  if (Math.abs(value) >= SCIENTIFIC_THRESHOLD) {
    return nf(locale, { ...base, notation: 'scientific', maximumFractionDigits: 1 }).format(value);
  }
  return nf(locale, { ...base, notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(value);
}

/** Percentual a partir de um valor em pontos percentuais: 5.2632 → "5,26%". */
export function formatPercent(
  percent: number,
  locale: Locale,
  opts: { maxFractionDigits?: number; minFractionDigits?: number; signed?: boolean } = {},
): string {
  if (!Number.isFinite(percent)) return DASH;
  return nf(locale, {
    style: 'percent',
    minimumFractionDigits: opts.minFractionDigits ?? 0,
    maximumFractionDigits: opts.maxFractionDigits ?? 2,
    signDisplay: opts.signed ? 'exceptZero' : 'auto',
  }).format(percent / 100);
}

/** Número simples (campos e textos): 10000 → "10.000" / "10,000". */
export function formatNumber(
  value: number,
  locale: Locale,
  opts: { maxFractionDigits?: number; minFractionDigits?: number } = {},
): string {
  if (!Number.isFinite(value)) return DASH;
  return nf(locale, {
    minimumFractionDigits: opts.minFractionDigits ?? 0,
    maximumFractionDigits: opts.maxFractionDigits ?? 2,
  }).format(value);
}

const DURATION_WORDS: Record<Locale, { year: [string, string]; month: [string, string]; and: string; y: string; m: string }> = {
  pt: { year: ['ano', 'anos'], month: ['mês', 'meses'], and: 'e', y: 'a', m: 'm' },
  en: { year: ['year', 'years'], month: ['month', 'months'], and: 'and', y: 'y', m: 'm' },
};

/**
 * Duração em meses: "22 anos e 3 meses", "33 anos", "3 meses" (omite a parte zerada).
 * `short`: "22a 3m" / "22y 3m".
 */
export function formatDuration(totalMonths: number, locale: Locale, style: 'long' | 'short' = 'long'): string {
  if (!Number.isFinite(totalMonths) || totalMonths < 0) return DASH;
  const years = Math.floor(totalMonths / 12);
  const months = Math.round(totalMonths - years * 12);
  const w = DURATION_WORDS[locale];
  if (style === 'short') {
    const parts = [];
    if (years > 0) parts.push(`${years}${w.y}`);
    if (months > 0 || years === 0) parts.push(`${months}${w.m}`);
    return parts.join(' ');
  }
  const plural = new Intl.PluralRules(LOCALE_CONFIG[locale].intl);
  const word = (n: number, forms: [string, string]) => `${n} ${plural.select(n) === 'one' ? forms[0] : forms[1]}`;
  const parts = [];
  if (years > 0) parts.push(word(years, w.year));
  if (months > 0 || years === 0) parts.push(word(months, w.month));
  return parts.join(` ${w.and} `);
}

/** Data do mês N da simulação: o mês 1 é o mês seguinte ao atual. */
export function monthToDate(month: number, now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth() + month, 1);
}

/** "mar. de 2049" / "Mar 2049". */
export function formatMonthYear(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(LOCALE_CONFIG[locale].intl, { month: 'short', year: 'numeric' }).format(date);
}
