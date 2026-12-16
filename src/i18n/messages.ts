import type { Locale } from '@/lib/locale';
import { en } from './en';
import { pt, type Messages } from './pt';

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { pt, en };

/** Substitui {chave} pelos valores informados. Chaves sem valor ficam como estão. */
export function interpolate(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
