import { describe, expect, it } from 'vitest';
import { simulate } from '@/lib/finance';
import { defaultInputs } from './inputs';
import { allScenarios, extraScenarios, makeScenarioB, scenarioMonthlyRate } from './scenarios';

describe('cenários', () => {
  it('B nasce como cópia do A com taxa +2 p.p.', () => {
    const i = defaultInputs('pt');
    expect(makeScenarioB(i)).toMatchObject({ initial: 10_000, monthly: 1_000, rate: 12, rateUnit: 'year' });
    expect(allScenarios(i).map((s) => s.id)).toEqual(['a', 'b']);
  });
  it('com taxa mensal, B usa a anual equivalente + 2 p.p.', () => {
    const b = makeScenarioB({ ...defaultInputs('pt'), rate: 1, rateUnit: 'month' });
    expect(b.rateUnit).toBe('year');
    expect(b.rate).toBeCloseTo(14.68, 2);
  });
  it('cenários salvos têm prioridade', () => {
    const i = { ...defaultInputs('en'), scenarios: [{ id: 'x', name: 'Mais', initial: 1, monthly: 2, rate: 3, rateUnit: 'year' as const }] };
    expect(extraScenarios(i)).toHaveLength(1);
    expect(allScenarios(i)[1]).toMatchObject({ id: 'x', index: 1, name: 'Mais' });
  });
  it('E6 (CA4.1, CA4.2): A ≈ 225.801,28 e B ≈ 252.988,52, iguais à Calculadora', () => {
    const [a, b] = allScenarios(defaultInputs('pt'));
    const run = (s: typeof a) =>
      simulate({ initial: s.initial!, monthly: s.monthly!, monthlyRate: scenarioMonthlyRate(s.rate, s.rateUnit)!, months: 120 }).at(-1)!
        .balance;
    expect(Math.abs(run(a) - 225_801.28)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(run(b) - 252_988.52)).toBeLessThanOrEqual(0.1);
  });
});
