/**
 * Análises derivadas do motor (Meta e Renda passiva), sem React.
 */
import {
  findReachMonth,
  MAX_MONTHS,
  monthlyIncome,
  requiredMonthlyContribution,
  requiredWealth,
  simulate,
  type MonthPoint,
  type ReachResult,
} from './finance';

export interface BaseInput {
  initial: number;
  monthly: number;
  monthlyRate: number;
}

/** Fim do gráfico da Meta: min(1200, ceil(mês × 1,15 / 12) × 12) (02-design.md 5.2). */
export function chartEndFor(reach: ReachResult, fallback = 120): number {
  if (reach.status === 'reached') return Math.min(MAX_MONTHS, Math.ceil((reach.month * 1.15) / 12) * 12);
  if (reach.status === 'notReached') return MAX_MONTHS;
  return fallback;
}

export interface GoalWhenResult {
  reach: ReachResult;
  points: MonthPoint[];
  /** Ponto do mês em que a meta é atingida (se atingida). */
  at?: MonthPoint;
}

/** Meta, modo A: "Quando atinjo?" */
export function goalWhen(input: BaseInput & { target: number }): GoalWhenResult {
  const reach = findReachMonth(input);
  const points = simulate({ ...input, months: chartEndFor(reach) });
  return { reach, points, at: reach.status === 'reached' ? points[reach.month] : undefined };
}

export interface Milestone {
  value: number;
  reach: ReachResult;
}

const MILESTONES = [100_000, 250_000, 500_000, 1_000_000];

/** Marcos intermediários (só os menores que a meta) + a própria meta por último. */
export function milestones(input: BaseInput & { target: number }): Milestone[] {
  const values = [...MILESTONES.filter((v) => v < input.target), input.target];
  return values.map((value) => ({ value, reach: findReachMonth({ ...input, target: value }) }));
}

export interface GoalHowResult {
  /** Aporte mensal necessário (nunca negativo). */
  contribution: number;
  /** A meta já é atingida sem aportes (meta ≤ P ou P sozinho chega lá no prazo). */
  noContributionNeeded: boolean;
  alreadyReached: boolean;
  points: MonthPoint[];
}

/** Meta, modo B: "Quanto aportar?" */
export function goalHow(input: { initial: number; monthlyRate: number; target: number; months: number }): GoalHowResult {
  const raw = requiredMonthlyContribution(input.initial, input.monthlyRate, input.target, input.months);
  const contribution = Math.max(0, raw);
  return {
    contribution,
    noContributionNeeded: raw <= 0,
    alreadyReached: input.target <= input.initial,
    points: simulate({ initial: input.initial, monthly: contribution, monthlyRate: input.monthlyRate, months: input.months }),
  };
}

export interface IncomeResult {
  wealthNeeded: number;
  reach: ReachResult;
  /** Série com a renda mensal possível em cada mês. */
  points: (MonthPoint & { income: number })[];
  /** Renda mensal gerada ao fim do prazo informado. */
  incomeAtPeriod: number;
}

/** Renda passiva (4.6): patrimônio necessário, quando chego lá e renda ao fim do prazo. */
export function passiveIncome(
  input: BaseInput & { desiredIncome: number; withdrawalRate: number; periodMonths: number },
): IncomeResult {
  const wealthNeeded = requiredWealth(input.desiredIncome, input.withdrawalRate);
  const reach = findReachMonth({ ...input, target: wealthNeeded });
  const end = Math.max(chartEndFor(reach), input.periodMonths);
  const series = simulate({ ...input, months: Math.min(MAX_MONTHS, end) });
  const points = series.map((p) => ({ ...p, income: monthlyIncome(p.balance, input.withdrawalRate) }));
  return {
    wealthNeeded,
    reach,
    points,
    incomeAtPeriod: points[Math.min(input.periodMonths, points.length - 1)].income,
  };
}
