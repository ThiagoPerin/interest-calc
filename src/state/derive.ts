/**
 * Validação e taxas derivadas das entradas (sem React).
 */
import { effectiveMonthlyRate, realAnnualRate, toAnnualRate, toMonths, type RateUnit } from '@/lib/finance';
import { LIMITS, resolveField, validateField, type FieldSpec, type FieldValue } from '@/lib/validation';
import { periodSpec, rateSpec, type Inputs } from './inputs';

/** ids dos campos (usados por "Ir para o campo"). */
export const FIELD_IDS = {
  initial: 'campo-valor-inicial',
  monthly: 'campo-aporte',
  rate: 'campo-taxa',
  period: 'campo-prazo',
  inflation: 'campo-inflacao',
  goalTarget: 'campo-meta',
  goalPeriod: 'campo-prazo-meta',
  incomeDesired: 'campo-renda',
  withdrawal: 'campo-retirada',
} as const;

export interface FieldCheck {
  id: string;
  value: FieldValue;
  spec: FieldSpec;
}

/** ids dos campos inválidos, na ordem informada (ordem do formulário). */
export function invalidIds(checks: FieldCheck[]): string[] {
  return checks.filter((c) => validateField(c.value, c.spec)).map((c) => c.id);
}

/** Valida e resolve um campo (vazio → valor padrão do spec). Lança se inválido: chame após invalidIds. */
export function must(value: FieldValue, spec: FieldSpec): number {
  const v = resolveField(value, spec);
  if (v === undefined) throw new Error('campo inválido');
  return v;
}

/** Inflação só bloqueia o resultado quando a chave está ligada. */
export function inflationCheck(i: Inputs): FieldCheck[] {
  return i.todayValues ? [{ id: FIELD_IDS.inflation, value: i.inflation, spec: LIMITS.inflation }] : [];
}

export function commonChecks(i: Inputs, opts: { monthly?: boolean; period?: boolean } = {}): FieldCheck[] {
  return [
    { id: FIELD_IDS.initial, value: i.initial, spec: LIMITS.initial },
    ...(opts.monthly === false ? [] : [{ id: FIELD_IDS.monthly, value: i.monthly, spec: LIMITS.monthly }]),
    { id: FIELD_IDS.rate, value: i.rate, spec: rateSpec(i.rateUnit) },
    ...(opts.period ? [{ id: FIELD_IDS.period, value: i.period, spec: periodSpec(i.periodUnit) }] : []),
    ...inflationCheck(i),
  ];
}

/** Taxa mensal usada pelo motor (real quando "valores de hoje" está ligado). Taxas em %. */
export function monthlyRateOf(i: Inputs, rate: number, unit: RateUnit): number {
  return effectiveMonthlyRate({
    rate: rate / 100,
    rateUnit: unit,
    todayValues: i.todayValues,
    inflation: (resolveField(i.inflation, LIMITS.inflation) ?? 0) / 100,
  });
}

/** Taxa real anual em % (para a faixa global e o atalho da Renda), ou undefined se faltar dado. */
export function realRatePercent(i: Inputs): number | undefined {
  const rate = resolveField(i.rate, rateSpec(i.rateUnit));
  const inflation = resolveField(i.inflation, LIMITS.inflation);
  if (rate === undefined || inflation === undefined) return undefined;
  return realAnnualRate(toAnnualRate(rate / 100, i.rateUnit), inflation / 100) * 100;
}

export function monthsOf(period: FieldValue, unit: Inputs['periodUnit']): number {
  return toMonths(must(period, periodSpec(unit)), unit);
}
