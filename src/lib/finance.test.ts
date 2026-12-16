import { describe, expect, it } from 'vitest';
import {
  annualToMonthly,
  deflateSeries,
  effectiveMonthlyRate,
  findReachMonth,
  futureValueClosedForm,
  monthlyIncome,
  monthlyToAnnual,
  nominalEquivalent,
  realAnnualRate,
  requiredMonthlyContribution,
  requiredWealth,
  samplePoints,
  simulate,
  toMonths,
  yearlyRows,
} from './finance';

/** |a − b| ≤ tol */
function expectClose(actual: number, expected: number, tol: number) {
  expect(Math.abs(actual - expected), `${actual} vs ${expected} (±${tol})`).toBeLessThanOrEqual(tol);
}

const I10 = annualToMonthly(0.1);
const I12 = annualToMonthly(0.12);
const INFL = 0.045;
const REAL_10 = annualToMonthly(realAnnualRate(0.1, INFL));
const last = <T,>(xs: T[]) => xs[xs.length - 1];

describe('conversão de taxas (4.2)', () => {
  it('10% a.a. → 0,797414% a.m.', () => {
    expectClose(I10, 0.00797414043, 1e-10);
  });
  it('12% a.a. → 0,94887929% a.m.', () => {
    expectClose(I12, 0.0094887929, 1e-9);
  });
  it('ida e volta anual ↔ mensal', () => {
    expectClose(monthlyToAnnual(annualToMonthly(0.1)), 0.1, 1e-12);
  });
  it('CA5.1: inflação 4,5% e 10% a.a. → taxa real 5,2632% a.a.', () => {
    expectClose(realAnnualRate(0.1, INFL) * 100, 5.2632, 0.0001);
    expectClose(REAL_10, 0.0042835896, 1e-9);
  });
  it('prazo em anos ↔ meses', () => {
    expect(toMonths(10, 'years')).toBe(120);
    expect(toMonths(120, 'months')).toBe(120);
  });
});

describe('exemplos de referência (4.8)', () => {
  it('E1: P 10.000 · A 1.000 · 10% a.a. · 10 anos', () => {
    const end = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: 120 }));
    expectClose(end.balance, 225_801.28, 0.01);
    expectClose(end.invested, 130_000, 0.01);
    expectClose(end.interest, 95_801.28, 0.01);
  });

  it('E1 confere com a fórmula fechada (oráculo)', () => {
    const end = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: 120 }));
    expectClose(end.balance, futureValueClosedForm(10_000, 1_000, I10, 120), 1e-6);
  });

  it('E1-zero (CA1.2): taxa 0% → 130.000,00 e juros 0,00 exatos', () => {
    const end = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: 0, months: 120 }));
    expect(end.balance).toBe(130_000);
    expect(end.interest).toBe(0);
  });

  it('E1-mensal (CA1.3): 0,797414% a.m. por 120 meses ≈ 10% a.a. por 10 anos', () => {
    const end = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: 0.00797414, months: 120 }));
    expectClose(end.balance, 225_801, 1);
  });

  it('CA1.4: 10 anos é idêntico a 120 meses', () => {
    const a = simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: toMonths(10, 'years') });
    const b = simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: toMonths(120, 'months') });
    expect(a).toEqual(b);
  });

  it('E2 (CA2.1): meta 1.000.000 atingida no mês 267', () => {
    const r = findReachMonth({ initial: 10_000, monthly: 1_000, monthlyRate: I10, target: 1_000_000 });
    expect(r).toEqual({ status: 'reached', month: 267 });
    const pts = simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: 267 });
    expectClose(pts[266].balance, 994_480, 5);
    expectClose(pts[267].balance, 1_003_411, 5);
    expect(pts[266].balance).toBeLessThan(1_000_000);
    expect(pts[267].balance).toBeGreaterThanOrEqual(1_000_000);
  });

  it('E3 (CA2.2): aporte necessário ≈ 1.298,59 e a simulação atinge a meta no mês 240', () => {
    const a = requiredMonthlyContribution(10_000, I10, 1_000_000, 240);
    expectClose(a, 1_298.59, 0.05);
    const end = last(simulate({ initial: 10_000, monthly: a, monthlyRate: I10, months: 240 }));
    expect(end.balance).toBeGreaterThanOrEqual(999_999);
  });

  it('E4 (CA3.1, CA3.2): renda 10.000 a 4% → 3.000.000, atingidos no mês 396', () => {
    const wealth = requiredWealth(10_000, 0.04);
    expect(wealth).toBe(3_000_000);
    const r = findReachMonth({ initial: 10_000, monthly: 1_000, monthlyRate: I10, target: wealth });
    expect(r).toEqual({ status: 'reached', month: 396 });
  });

  it('E5 (CA3.3): E4 com inflação 4,5% e aportes reajustados → mês 606', () => {
    const rate = effectiveMonthlyRate({ rate: 0.1, rateUnit: 'year', todayValues: true, inflation: INFL });
    const r = findReachMonth({ initial: 10_000, monthly: 1_000, monthlyRate: rate, target: 3_000_000 });
    expect(r).toEqual({ status: 'reached', month: 606 });
  });

  it('E6 (CA4.1): 12% a.a. → 252.988,52; diferença vs. E1 ≈ +27.187 (+12,0%)', () => {
    const a = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: 120 })).balance;
    const b = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I12, months: 120 })).balance;
    expectClose(b, 252_988.52, 0.1);
    expectClose(b - a, 27_187, 1);
    expectClose(((b - a) / a) * 100, 12.0, 0.05);
  });

  it('E7 (CA5.2): E1 com inflação 4,5% e aportes reajustados ≈ 173.155,33 de hoje', () => {
    const rate = effectiveMonthlyRate({ rate: 0.1, rateUnit: 'year', todayValues: true, inflation: INFL });
    const end = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: rate, months: 120 }));
    expectClose(end.balance, 173_155.33, 1);
  });

  it('E8 (CA5.3): E1 com aportes fixos → nominal 225.801,28 ≈ 145.399,70 de hoje', () => {
    const nominal = simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: 120 });
    expectClose(last(nominal).balance, 225_801.28, 0.01);
    const real = deflateSeries(nominal, annualToMonthly(INFL));
    expectClose(last(real).balance, 145_399.7, 1);
  });

  it('E9 (CA2.3): meta ≤ valor inicial → já atingida, mês 0', () => {
    expect(findReachMonth({ initial: 50_000, monthly: 0, monthlyRate: I10, target: 10_000 })).toEqual({
      status: 'already',
      month: 0,
    });
  });

  it('E10 (CA2.5): P 0 · A 100 · 0% · meta 1.000.000 → não atingida; 120.000,00 em 1.200 meses', () => {
    expect(findReachMonth({ initial: 0, monthly: 100, monthlyRate: 0, target: 1_000_000 })).toEqual({
      status: 'notReached',
      month: null,
      balanceAtMax: 120_000,
    });
  });
});

describe('casos de borda (4.9)', () => {
  it('taxa 0% não gera NaN em nenhuma função', () => {
    const pts = simulate({ initial: 0, monthly: 0, monthlyRate: 0, months: 1200 });
    expect(pts.every((p) => Number.isFinite(p.balance) && Number.isFinite(p.interest))).toBe(true);
    expect(requiredMonthlyContribution(0, 0, 1_200, 120)).toBe(10);
  });

  it('taxa real negativa calcula normalmente (CA5.4)', () => {
    const rate = effectiveMonthlyRate({ rate: 0.03, rateUnit: 'year', todayValues: true, inflation: 0.1 });
    expect(rate).toBeLessThan(0);
    const end = last(simulate({ initial: 10_000, monthly: 1_000, monthlyRate: rate, months: 120 }));
    expect(Number.isFinite(end.balance)).toBe(true);
    expect(end.balance).toBeLessThan(end.invested);
  });

  it('CA5.5: com a chave desligada a taxa é exatamente a nominal', () => {
    expect(effectiveMonthlyRate({ rate: 0.1, rateUnit: 'year', todayValues: false, inflation: INFL })).toBe(I10);
    expect(effectiveMonthlyRate({ rate: 0.01, rateUnit: 'month', todayValues: false, inflation: INFL })).toBe(0.01);
  });

  it('aporte necessário ≤ 0 quando o valor inicial já alcança a meta no prazo (CA2.4)', () => {
    expect(requiredMonthlyContribution(500_000, I10, 1_000_000, 240)).toBeLessThanOrEqual(0);
  });

  it('valores enormes (P 1e9, 100% a.a., 100 anos) continuam finitos', () => {
    const end = last(simulate({ initial: 1e9, monthly: 1e8, monthlyRate: annualToMonthly(1), months: 1200 }));
    expect(Number.isFinite(end.balance)).toBe(true);
  });

  it('o prazo nunca passa de 1.200 meses', () => {
    expect(simulate({ initial: 1, monthly: 1, monthlyRate: 0, months: 5000 })).toHaveLength(1201);
  });
});

describe('renda passiva (4.6)', () => {
  it('CA3.4: R$ 1.000.000 a 4% → R$ 3.333,33/mês', () => {
    expectClose(monthlyIncome(1_000_000, 0.04), 3_333.33, 0.005);
  });
});

describe('tabela anual e amostragem', () => {
  const pts = simulate({ initial: 10_000, monthly: 1_000, monthlyRate: I10, months: 120 });

  it('CA1.5: a última linha da tabela é igual ao resumo', () => {
    const rows = yearlyRows(pts);
    expect(rows).toHaveLength(10);
    const end = last(pts);
    expect(last(rows).balance).toBe(end.balance);
    expect(last(rows).invested).toBe(end.invested);
    expect(last(rows).totalInterest).toBe(end.interest);
  });

  it('aportes e juros do ano somam o total', () => {
    const rows = yearlyRows(pts);
    const contributions = rows.reduce((s, r) => s + r.contributions, 0);
    const interest = rows.reduce((s, r) => s + r.interest, 0);
    expect(contributions).toBeCloseTo(120_000, 6);
    expectClose(interest, last(pts).interest, 1e-6);
  });

  it('ano parcial vira a última linha', () => {
    const rows = yearlyRows(simulate({ initial: 0, monthly: 1, monthlyRate: 0, months: 18 }));
    expect(rows.map((r) => [r.year, r.month])).toEqual([
      [1, 12],
      [2, 18],
    ]);
  });

  it('amostragem: 1 ponto por ano + último mês + meses extras', () => {
    const sampled = samplePoints(simulate({ initial: 0, monthly: 1, monthlyRate: 0, months: 50 }), [37]);
    expect(sampled.map((p) => p.month)).toEqual([0, 12, 24, 36, 37, 48, 50]);
    expect(samplePoints(pts.slice(0, 37))).toHaveLength(37);
  });
});

describe('valor nominal equivalente', () => {
  it('real × (1+π_a)^anos', () => {
    expectClose(nominalEquivalent(100, 0.045, 120), 100 * Math.pow(1.045, 10), 1e-9);
  });
});
