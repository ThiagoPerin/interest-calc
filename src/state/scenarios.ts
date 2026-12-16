/**
 * Cenários do Comparar. O A usa as entradas compartilhadas; B e C são próprios.
 */
import { annualToMonthly, toAnnualRate } from '@/lib/finance';
import { LIMITS, resolveField, type FieldValue } from '@/lib/validation';
import { rateSpec, type Inputs, type ScenarioInput } from './inputs';

export const MAX_SCENARIOS = 3;
export const MIN_SCENARIOS = 2;
export const SCENARIO_LETTERS = ['A', 'B', 'C'] as const;
export const SCENARIO_COLORS = [
  'var(--color-chart-scenario-a)',
  'var(--color-chart-scenario-b)',
  'var(--color-chart-scenario-c)',
] as const;
/** A contínua, B tracejada, C pontilhada. */
export const SCENARIO_DASHES = [undefined, '8 4', '2 4'] as const;

/** Visão uniforme de um cenário (A incluído). */
export interface ScenarioView extends Omit<ScenarioInput, 'id'> {
  id: string;
  index: number;
}

/**
 * B nasce como cópia do A com taxa +2 p.p. ao ano. Se o A estiver em taxa mensal, usa a taxa
 * anual equivalente + 2 p.p. e grava em "ao ano" (decisão do front-end, registrada em decisoes.md).
 */
export function makeScenarioB(i: Inputs): ScenarioInput {
  const rate = resolveField(i.rate, rateSpec(i.rateUnit));
  const annual = rate === undefined ? 10 : toAnnualRate(rate / 100, i.rateUnit) * 100;
  return {
    id: 'b',
    name: null,
    initial: i.initial,
    monthly: i.monthly,
    rate: Math.min(LIMITS.rateYear.max, Math.round((annual + 2) * 100) / 100),
    rateUnit: 'year',
  };
}

/** Cenários extras (B, C), materializando o B padrão enquanto o usuário não o editou. */
export function extraScenarios(i: Inputs): ScenarioInput[] {
  return i.scenarios ?? [makeScenarioB(i)];
}

export function allScenarios(i: Inputs): ScenarioView[] {
  const a: ScenarioView = {
    id: 'a',
    index: 0,
    name: i.scenarioAName,
    initial: i.initial,
    monthly: i.monthly,
    rate: i.rate,
    rateUnit: i.rateUnit,
  };
  return [a, ...extraScenarios(i).map((s, k) => ({ ...s, index: k + 1 }))];
}

let seq = 0;
export function newScenarioId(): string {
  seq += 1;
  return `s${Date.now().toString(36)}${seq}`;
}

/** Cópia de um cenário (Duplicar / Adicionar). */
export function copyScenario(s: Pick<ScenarioInput, 'initial' | 'monthly' | 'rate' | 'rateUnit'>): ScenarioInput {
  return { id: newScenarioId(), name: null, initial: s.initial, monthly: s.monthly, rate: s.rate, rateUnit: s.rateUnit };
}

/** Taxa mensal (fração) sem inflação; útil para testes. */
export function scenarioMonthlyRate(rate: FieldValue, unit: ScenarioInput['rateUnit']): number | undefined {
  const r = resolveField(rate, rateSpec(unit));
  return r === undefined ? undefined : unit === 'year' ? annualToMonthly(r / 100) : r / 100;
}
