import { describe, expect, it } from 'vitest';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDuration,
  formatMonthYear,
  formatNumber,
  formatPercent,
  monthToDate,
} from './format';

/** Intl usa espaço não separável entre "R$" e o número. */
const nb = (s: string) => s.replace(/[  ]/g, ' ');

describe('formatCurrency (CA1.6, bug 1)', () => {
  it('PT usa R$ com ponto de milhar e vírgula decimal', () => {
    expect(nb(formatCurrency(1234.56, 'pt'))).toBe('R$ 1.234,56');
    expect(nb(formatCurrency(225801.2849, 'pt'))).toBe('R$ 225.801,28');
  });
  it('EN usa $ com vírgula de milhar e ponto decimal', () => {
    expect(formatCurrency(1234.56, 'en')).toBe('$1,234.56');
  });
  it('nunca mistura os formatos ($1.234,56)', () => {
    expect(formatCurrency(1234.56, 'en')).not.toBe('$1.234,56');
    expect(nb(formatCurrency(1234.56, 'pt'))).not.toContain('$1');
  });
  it('NaN e Infinity viram travessão', () => {
    expect(formatCurrency(Number.NaN, 'pt')).toBe('—');
    expect(formatCurrency(Number.POSITIVE_INFINITY, 'en')).toBe('—');
  });
  it('valores acima de 1e15 ficam compactos e acima de 1e18 em notação científica', () => {
    expect(nb(formatCurrency(1.2e15, 'pt'))).toBe('R$ 1200 tri');
    expect(formatCurrency(1.2e15, 'en')).toBe('$1200T');
    expect(nb(formatCurrency(1.27e39, 'pt'))).toBe('R$ 1,27E39');
  });
  it('sinal explícito em diferenças', () => {
    expect(nb(formatCurrency(27187.24, 'pt', { signed: true }))).toBe('+R$ 27.187,24');
    expect(formatCurrency(-5, 'en', { signed: true })).toBe('-$5.00');
    expect(formatCurrency(0, 'en', { signed: true })).toBe('$0.00');
  });
});

describe('formatCompactCurrency', () => {
  it('PT e EN', () => {
    expect(nb(formatCompactCurrency(1_200_000, 'pt'))).toBe('R$ 1,2 mi');
    expect(nb(formatCompactCurrency(250_000, 'pt'))).toBe('R$ 250 mil');
    expect(formatCompactCurrency(1_200_000, 'en')).toBe('$1.2M');
    expect(formatCompactCurrency(250_000, 'en')).toBe('$250K');
  });
});

describe('formatPercent e formatNumber', () => {
  it('percentual com vírgula em PT e ponto em EN', () => {
    expect(formatPercent(10.5, 'pt')).toBe('10,5%');
    expect(formatPercent(10.5, 'en')).toBe('10.5%');
    expect(formatPercent(5.263157, 'pt')).toBe('5,26%');
    expect(formatPercent(12, 'pt', { signed: true, maxFractionDigits: 1 })).toBe('+12%');
  });
  it('número com separador de milhar', () => {
    expect(formatNumber(10000, 'pt', { minFractionDigits: 2 })).toBe('10.000,00');
    expect(formatNumber(10000, 'en', { minFractionDigits: 2 })).toBe('10,000.00');
  });
});

describe('formatDuration', () => {
  it('PT omite a parte zerada e usa plural correto', () => {
    expect(formatDuration(267, 'pt')).toBe('22 anos e 3 meses');
    expect(formatDuration(396, 'pt')).toBe('33 anos');
    expect(formatDuration(3, 'pt')).toBe('3 meses');
    expect(formatDuration(12, 'pt')).toBe('1 ano');
    expect(formatDuration(13, 'pt')).toBe('1 ano e 1 mês');
  });
  it('EN', () => {
    expect(formatDuration(267, 'en')).toBe('22 years and 3 months');
    expect(formatDuration(12, 'en')).toBe('1 year');
    expect(formatDuration(1, 'en')).toBe('1 month');
  });
  it('formato curto', () => {
    expect(formatDuration(267, 'pt', 'short')).toBe('22a 3m');
    expect(formatDuration(396, 'en', 'short')).toBe('33y');
    expect(formatDuration(5, 'en', 'short')).toBe('5m');
  });
});

describe('datas', () => {
  it('mês 1 é o mês seguinte ao atual', () => {
    const now = new Date(2026, 11, 16);
    expect(monthToDate(1, now)).toEqual(new Date(2027, 0, 1));
    expect(monthToDate(267, now)).toEqual(new Date(2049, 2, 1));
  });
  it('mês/ano por idioma', () => {
    expect(formatMonthYear(new Date(2049, 2, 1), 'pt')).toBe('mar. de 2049');
    expect(formatMonthYear(new Date(2049, 2, 1), 'en')).toBe('Mar 2049');
  });
});
