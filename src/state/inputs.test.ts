import { describe, expect, it } from 'vitest';
import { defaultInputs, resetInputs, sanitizeInputs } from './inputs';

describe('entradas compartilhadas', () => {
  it('padrões por idioma (inflação e renda)', () => {
    expect(defaultInputs('pt')).toMatchObject({ inflation: 4.5, incomeDesired: 10_000, rate: 10, period: 10 });
    expect(defaultInputs('en')).toMatchObject({ inflation: 3, incomeDesired: 5_000 });
  });
  it('restaurar exemplo mantém a faixa global', () => {
    const cur = { ...defaultInputs('pt'), initial: 5, todayValues: true, inflation: 7 };
    expect(resetInputs(cur, 'pt')).toMatchObject({ initial: 10_000, todayValues: true, inflation: 7 });
  });
  it('ida e volta pelo JSON preserva as entradas', () => {
    const cur = { ...defaultInputs('pt'), initial: 123, monthly: null, rateUnit: 'month' as const, rate: 1 };
    expect(sanitizeInputs(JSON.parse(JSON.stringify(cur)), 'en')).toEqual(cur);
  });
  it('descarta valores inválidos ou fora da faixa', () => {
    const s = sanitizeInputs({ initial: -1, rate: 500, rateUnit: 'x', withdrawal: 'abc', scenarios: 'oops' }, 'pt');
    expect(s).toMatchObject({ initial: 10_000, rate: 10, rateUnit: 'year', withdrawal: 4, scenarios: null });
    expect(sanitizeInputs(null, 'en')).toEqual(defaultInputs('en'));
  });
});
