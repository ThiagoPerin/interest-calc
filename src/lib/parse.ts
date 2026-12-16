/**
 * Parse de campos numéricos bilíngue (regra V3 do escopo).
 * PT aceita "10.000,50", "10000,50" e "10000.50". EN aceita "10,000.50" e "10000.50".
 * Retorna `null` para vazio e `NaN` para texto inválido (inclusive negativos).
 */
import type { Locale } from './locale';

/** Agrupamento de milhar válido: "1.000", "12.345.678" (não começa com 0, para "0.797" ser decimal). */
const groupedWith = (sep: string) => new RegExp(`^[1-9]\\d{0,2}(\\${sep}\\d{3})+$`);
const GROUPED_DOT = groupedWith('.');
const GROUPED_COMMA = groupedWith(',');
const PLAIN = /^(\d+(\.\d*)?|\.\d+)$/;

export function parseNumber(text: string, locale: Locale): number | null {
  const s = text.replace(/[\s  %]/g, '');
  if (s === '') return null;
  if (/[^\d.,]/.test(s)) return Number.NaN;

  const hasDot = s.includes('.');
  const hasComma = s.includes(',');
  let normalized: string;

  if (hasDot && hasComma) {
    // O separador que aparece por último é o decimal.
    const decimal = s.lastIndexOf(',') > s.lastIndexOf('.') ? ',' : '.';
    const thousands = decimal === ',' ? '.' : ',';
    const [intPart, frac, ...rest] = s.split(decimal);
    if (rest.length > 0 || (!groupedWith(thousands).test(intPart) && !/^\d+$/.test(intPart))) return Number.NaN;
    normalized = `${intPart.split(thousands).join('')}.${frac}`;
  } else if (hasComma) {
    // PT: vírgula é decimal. EN: vírgula é milhar quando bem agrupada; senão, decimal (tolerância).
    if (locale === 'en' && GROUPED_COMMA.test(s)) normalized = s.split(',').join('');
    else if ((s.match(/,/g) ?? []).length === 1) normalized = s.replace(',', '.');
    else if (GROUPED_COMMA.test(s)) normalized = s.split(',').join('');
    else return Number.NaN;
  } else if (hasDot) {
    // PT: ponto é milhar quando bem agrupado ("10.000"); senão, decimal ("10000.50", "4.5").
    if (locale === 'pt' && GROUPED_DOT.test(s)) normalized = s.split('.').join('');
    else if ((s.match(/\./g) ?? []).length === 1) normalized = s;
    else if (GROUPED_DOT.test(s)) normalized = s.split('.').join('');
    else return Number.NaN;
  } else {
    normalized = s;
  }

  if (!PLAIN.test(normalized)) return Number.NaN;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : Number.NaN;
}
