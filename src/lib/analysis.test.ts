import { describe, expect, it } from 'vitest';
import { chartEndFor, goalHow, goalWhen, milestones, passiveIncome } from './analysis';
import { annualToMonthly, effectiveMonthlyRate } from './finance';

const I10 = annualToMonthly(0.1);
const base = { initial: 10_000, monthly: 1_000, monthlyRate: I10 };

describe('Meta, modo A', () => {
  it('E2: atinge 1.000.000 no mês 267; gráfico até o mês 312', () => {
    const r = goalWhen({ ...base, target: 1_000_000 });
    expect(r.reach).toEqual({ status: 'reached', month: 267 });
    expect(r.at?.balance).toBeGreaterThanOrEqual(1_000_000);
    expect(r.points.at(-1)?.month).toBe(312);
  });
  it('E9: meta ≤ valor inicial', () => {
    expect(goalWhen({ initial: 50_000, monthly: 0, monthlyRate: I10, target: 10_000 }).reach.status).toBe('already');
  });
  it('E10: não atingida em 100 anos; gráfico vai a 1.200 meses', () => {
    const r = goalWhen({ initial: 0, monthly: 100, monthlyRate: 0, target: 1_000_000 });
    expect(r.reach).toEqual({ status: 'notReached', month: null, balanceAtMax: 120_000 });
    expect(r.points).toHaveLength(1201);
  });
  it('fim do gráfico nunca passa de 1.200', () => {
    expect(chartEndFor({ status: 'reached', month: 1100 })).toBe(1200);
  });
  it('marcos: só os menores que a meta, com a meta por último', () => {
    const ms = milestones({ ...base, target: 300_000 });
    expect(ms.map((x) => x.value)).toEqual([100_000, 250_000, 300_000]);
    const all = milestones({ ...base, target: 1_000_000 });
    expect(all.map((x) => x.value)).toEqual([100_000, 250_000, 500_000, 1_000_000]);
    expect(all.at(-1)?.reach).toEqual({ status: 'reached', month: 267 });
  });
});

describe('Meta, modo B', () => {
  it('E3: ≈ 1.298,59/mês', () => {
    const r = goalHow({ initial: 10_000, monthlyRate: I10, target: 1_000_000, months: 240 });
    expect(Math.abs(r.contribution - 1_298.59)).toBeLessThanOrEqual(0.05);
    expect(r.noContributionNeeded).toBe(false);
    expect(r.points.at(-1)!.balance).toBeGreaterThanOrEqual(999_999);
  });
  it('CA2.3: meta ≤ P → aporte 0 e "já atingida"', () => {
    const r = goalHow({ initial: 50_000, monthlyRate: I10, target: 10_000, months: 12 });
    expect(r).toMatchObject({ contribution: 0, noContributionNeeded: true, alreadyReached: true });
  });
  it('CA2.4: P sozinho alcança no prazo → aporte 0, nunca negativo', () => {
    const r = goalHow({ initial: 500_000, monthlyRate: I10, target: 1_000_000, months: 240 });
    expect(r).toMatchObject({ contribution: 0, noContributionNeeded: true, alreadyReached: false });
  });
});

describe('Renda passiva', () => {
  it('E4: patrimônio 3.000.000 no mês 396; renda em 10 anos', () => {
    const r = passiveIncome({ ...base, desiredIncome: 10_000, withdrawalRate: 0.04, periodMonths: 120 });
    expect(r.wealthNeeded).toBe(3_000_000);
    expect(r.reach).toEqual({ status: 'reached', month: 396 });
    expect(r.incomeAtPeriod).toBeCloseTo((225_801.28 * 0.04) / 12, 1);
    expect(r.points[396].income).toBeGreaterThanOrEqual(10_000);
  });
  it('E5: com inflação 4,5% (aportes reajustados) → mês 606', () => {
    const monthlyRate = effectiveMonthlyRate({ rate: 0.1, rateUnit: 'year', todayValues: true, inflation: 0.045 });
    const r = passiveIncome({ ...base, monthlyRate, desiredIncome: 10_000, withdrawalRate: 0.04, periodMonths: 120 });
    expect(r.reach).toEqual({ status: 'reached', month: 606 });
  });
  it('CA3.5: inalcançável em 100 anos', () => {
    const r = passiveIncome({ initial: 0, monthly: 10, monthlyRate: 0, desiredIncome: 100_000, withdrawalRate: 0.04, periodMonths: 120 });
    expect(r.reach.status).toBe('notReached');
    expect(r.points).toHaveLength(1201);
  });
});
