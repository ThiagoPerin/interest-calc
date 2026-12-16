import { describe, expect, it } from 'vitest';
import { parseNumber } from './parse';
import { LIMITS, resolveField, validateField } from './validation';

describe('parseNumber (V3)', () => {
  it('PT aceita "10.000,50", "10000,50" e "10000.50"', () => {
    expect(parseNumber('10.000,50', 'pt')).toBe(10000.5);
    expect(parseNumber('10000,50', 'pt')).toBe(10000.5);
    expect(parseNumber('10000.50', 'pt')).toBe(10000.5);
  });
  it('PT trata ponto agrupado como milhar', () => {
    expect(parseNumber('10.000', 'pt')).toBe(10000);
    expect(parseNumber('1.000.000', 'pt')).toBe(1_000_000);
    expect(parseNumber('1.000.000,00', 'pt')).toBe(1_000_000);
  });
  it('PT trata ponto não agrupado como decimal', () => {
    expect(parseNumber('4.5', 'pt')).toBe(4.5);
    expect(parseNumber('0.797', 'pt')).toBe(0.797);
    expect(parseNumber('4,5', 'pt')).toBe(4.5);
  });
  it('EN aceita "10,000.50" e "10000.50"', () => {
    expect(parseNumber('10,000.50', 'en')).toBe(10000.5);
    expect(parseNumber('10000.50', 'en')).toBe(10000.5);
    expect(parseNumber('1,000', 'en')).toBe(1000);
    expect(parseNumber('1,000,000', 'en')).toBe(1_000_000);
  });
  it('EN tolera vírgula decimal quando não é agrupamento', () => {
    expect(parseNumber('4,5', 'en')).toBe(4.5);
  });
  it('ida e volta com o formato exibido no campo', () => {
    expect(parseNumber('1.000.000,00', 'pt')).toBe(1e6);
    expect(parseNumber('1,000,000.00', 'en')).toBe(1e6);
  });
  it('vazio é null; ignora espaços e %', () => {
    expect(parseNumber('', 'pt')).toBeNull();
    expect(parseNumber('   ', 'en')).toBeNull();
    expect(parseNumber(' 10 % ', 'pt')).toBe(10);
  });
  it('rejeita negativos e texto (NaN)', () => {
    expect(parseNumber('-10', 'pt')).toBeNaN();
    expect(parseNumber('abc', 'en')).toBeNaN();
    expect(parseNumber('1,2,3', 'pt')).toBeNaN();
    expect(parseNumber('1.2.3', 'en')).toBeNaN();
    expect(parseNumber('1e5', 'en')).toBeNaN();
    expect(parseNumber('10,000.50.1', 'en')).toBeNaN();
  });
});

describe('validação de campos (V1, CA1.7)', () => {
  it('aporte vazio vale 0 sem erro (bug 6)', () => {
    expect(validateField(null, LIMITS.monthly)).toBeNull();
    expect(resolveField(null, LIMITS.monthly)).toBe(0);
  });
  it('taxa vazia é obrigatória', () => {
    expect(validateField(null, LIMITS.rateYear)).toEqual({ code: 'required' });
  });
  it('taxa 0% é válida (V2)', () => {
    expect(validateField(0, LIMITS.rateYear)).toBeNull();
  });
  it('limites de taxa: 100% a.a. e 6% a.m.', () => {
    expect(validateField(100, LIMITS.rateYear)).toBeNull();
    expect(validateField(100.01, LIMITS.rateYear)).toEqual({ code: 'range', min: 0, max: 100 });
    expect(validateField(6.5, LIMITS.rateMonth)).toEqual({ code: 'range', min: 0, max: 6 });
  });
  it('texto inválido', () => {
    expect(validateField(Number.NaN, LIMITS.initial)).toEqual({ code: 'invalidNumber' });
    expect(resolveField(Number.NaN, LIMITS.initial)).toBeUndefined();
  });
  it('meta precisa ser > 0', () => {
    expect(validateField(0, LIMITS.target)?.code).toBe('range');
    expect(validateField(1, LIMITS.target)).toBeNull();
  });
  it('prazo inteiro entre 1 e 1.200 meses', () => {
    expect(validateField(1200, LIMITS.periodMonths)).toBeNull();
    expect(validateField(1201, LIMITS.periodMonths)?.code).toBe('range');
    expect(validateField(1.5, LIMITS.periodMonths)).toEqual({ code: 'invalidNumber' });
  });
  it('taxa de retirada entre 1% e 15%', () => {
    expect(validateField(0.5, LIMITS.withdrawal)?.code).toBe('range');
    expect(validateField(4, LIMITS.withdrawal)).toBeNull();
  });
});
