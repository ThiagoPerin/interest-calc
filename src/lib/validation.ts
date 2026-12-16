/**
 * Limites e validação dos campos (01-escopo.md, 3.0 e tabelas de cada seção).
 * O valor de um campo é `number` (válido ou fora da faixa), `null` (vazio) ou `NaN` (texto inválido).
 */
export type FieldValue = number | null;

export interface FieldSpec {
  min: number;
  max: number;
  /** Vazio é erro? Quando falso, vazio vale `emptyAs`. */
  required: boolean;
  emptyAs?: number;
  /** O mínimo é exclusivo (ex.: meta > 0). */
  minExclusive?: boolean;
  integer?: boolean;
}

export type FieldError =
  | { code: 'required' }
  | { code: 'invalidNumber' }
  | { code: 'range'; min: number; max: number };

export const LIMITS = {
  initial: { min: 0, max: 1_000_000_000, required: false, emptyAs: 0 },
  monthly: { min: 0, max: 100_000_000, required: false, emptyAs: 0 },
  rateYear: { min: 0, max: 100, required: true },
  rateMonth: { min: 0, max: 6, required: true },
  periodYears: { min: 1, max: 100, required: true, integer: true },
  periodMonths: { min: 1, max: 1200, required: true, integer: true },
  inflation: { min: 0, max: 50, required: true },
  target: { min: 0, max: 10_000_000_000, required: true, minExclusive: true },
  desiredIncome: { min: 0, max: 100_000_000, required: true, minExclusive: true },
  withdrawal: { min: 1, max: 15, required: true },
} satisfies Record<string, FieldSpec>;

export function validateField(value: FieldValue, spec: FieldSpec): FieldError | null {
  if (value === null) return spec.required ? { code: 'required' } : null;
  if (Number.isNaN(value)) return { code: 'invalidNumber' };
  if (spec.integer && !Number.isInteger(value)) return { code: 'invalidNumber' };
  const belowMin = spec.minExclusive ? value <= spec.min : value < spec.min;
  if (belowMin || value > spec.max) return { code: 'range', min: spec.min, max: spec.max };
  return null;
}

/** Valor numérico para o cálculo, ou `undefined` se o campo for inválido. */
export function resolveField(value: FieldValue, spec: FieldSpec): number | undefined {
  if (validateField(value, spec)) return undefined;
  return value === null ? (spec.emptyAs ?? 0) : value;
}
