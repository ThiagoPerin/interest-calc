/**
 * Entradas do app (compartilhadas entre as seções, 01-escopo.md 2). Valores numéricos ficam
 * em forma canônica (number | null | NaN), independentes do idioma: trocar PT/EN não perde nada.
 */
import type { PeriodUnit, RateUnit } from '@/lib/finance';
import type { Locale } from '@/lib/locale';
import { LIMITS, validateField, type FieldSpec, type FieldValue } from '@/lib/validation';

export type GoalMode = 'when' | 'how';

export interface ScenarioInput {
  id: string;
  /** Nome editado pelo usuário; null = padrão ("Cenário B"). */
  name: string | null;
  initial: FieldValue;
  monthly: FieldValue;
  rate: FieldValue;
  rateUnit: RateUnit;
}

export interface Inputs {
  initial: FieldValue;
  monthly: FieldValue;
  rate: FieldValue;
  rateUnit: RateUnit;
  period: FieldValue;
  periodUnit: PeriodUnit;
  todayValues: boolean;
  inflation: FieldValue;
  goalMode: GoalMode;
  goalTarget: FieldValue;
  goalPeriod: FieldValue;
  goalPeriodUnit: PeriodUnit;
  incomeDesired: FieldValue;
  withdrawal: FieldValue;
  /** Cenário A usa as entradas compartilhadas; só o nome é próprio. */
  scenarioAName: string | null;
  /** Cenários B e C. null = ainda não criados (B nasce como cópia do A com taxa +2 p.p.). */
  scenarios: ScenarioInput[] | null;
}

export function rateSpec(unit: RateUnit): FieldSpec {
  return unit === 'year' ? LIMITS.rateYear : LIMITS.rateMonth;
}

export function periodSpec(unit: PeriodUnit): FieldSpec {
  return unit === 'years' ? LIMITS.periodYears : LIMITS.periodMonths;
}

/** Valores de exemplo (V4). Inflação e renda dependem do idioma. */
export function defaultInputs(locale: Locale): Inputs {
  return {
    initial: 10_000,
    monthly: 1_000,
    rate: 10,
    rateUnit: 'year',
    period: 10,
    periodUnit: 'years',
    todayValues: false,
    inflation: locale === 'pt' ? 4.5 : 3,
    goalMode: 'when',
    goalTarget: 1_000_000,
    goalPeriod: 20,
    goalPeriodUnit: 'years',
    incomeDesired: locale === 'pt' ? 10_000 : 5_000,
    withdrawal: 4,
    scenarioAName: null,
    scenarios: null,
  };
}

/** Restaura o exemplo mantendo a faixa global (chave e inflação). */
export function resetInputs(current: Inputs, locale: Locale): Inputs {
  return { ...defaultInputs(locale), todayValues: current.todayValues, inflation: current.inflation };
}

/* ------------------------- Persistência ------------------------- */

const isUnit = <T extends string>(v: unknown, options: readonly T[]): v is T => options.includes(v as T);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

function num(raw: unknown, spec: FieldSpec, fallback: FieldValue): FieldValue {
  if (raw !== null && typeof raw !== 'number') return fallback;
  return validateField(raw, spec) ? fallback : raw;
}

function name(raw: unknown): string | null {
  return typeof raw === 'string' && raw.trim() !== '' ? raw.slice(0, 40) : null;
}

/** Lê entradas salvas, descartando (com o valor padrão) tudo que for inválido. */
export function sanitizeInputs(raw: unknown, locale: Locale): Inputs {
  const d = defaultInputs(locale);
  if (!isObj(raw)) return d;
  const rateUnit = isUnit(raw.rateUnit, ['year', 'month'] as const) ? raw.rateUnit : d.rateUnit;
  const periodUnit = isUnit(raw.periodUnit, ['years', 'months'] as const) ? raw.periodUnit : d.periodUnit;
  const goalPeriodUnit = isUnit(raw.goalPeriodUnit, ['years', 'months'] as const) ? raw.goalPeriodUnit : d.goalPeriodUnit;
  const scenarios = Array.isArray(raw.scenarios)
    ? raw.scenarios
        .filter(isObj)
        .slice(0, 2)
        .map((s, i): ScenarioInput => {
          const unit = isUnit(s.rateUnit, ['year', 'month'] as const) ? s.rateUnit : 'year';
          return {
            id: typeof s.id === 'string' ? s.id : `s${i}`,
            name: name(s.name),
            initial: num(s.initial, LIMITS.initial, d.initial),
            monthly: num(s.monthly, LIMITS.monthly, d.monthly),
            rate: num(s.rate, rateSpec(unit), 12),
            rateUnit: unit,
          };
        })
    : null;
  return {
    initial: num(raw.initial, LIMITS.initial, d.initial),
    monthly: num(raw.monthly, LIMITS.monthly, d.monthly),
    rate: num(raw.rate, rateSpec(rateUnit), rateUnit === d.rateUnit ? d.rate : 0.8),
    rateUnit,
    period: num(raw.period, periodSpec(periodUnit), periodUnit === 'years' ? d.period : 120),
    periodUnit,
    todayValues: typeof raw.todayValues === 'boolean' ? raw.todayValues : d.todayValues,
    inflation: num(raw.inflation, LIMITS.inflation, d.inflation),
    goalMode: isUnit(raw.goalMode, ['when', 'how'] as const) ? raw.goalMode : d.goalMode,
    goalTarget: num(raw.goalTarget, LIMITS.target, d.goalTarget),
    goalPeriod: num(raw.goalPeriod, periodSpec(goalPeriodUnit), goalPeriodUnit === 'years' ? d.goalPeriod : 240),
    goalPeriodUnit,
    incomeDesired: num(raw.incomeDesired, LIMITS.desiredIncome, d.incomeDesired),
    withdrawal: num(raw.withdrawal, LIMITS.withdrawal, d.withdrawal),
    scenarioAName: name(raw.scenarioAName),
    scenarios: scenarios && scenarios.length > 0 ? scenarios : null,
  };
}
