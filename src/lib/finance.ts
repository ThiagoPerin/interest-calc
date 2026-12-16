/**
 * Motor de cálculo do Interest Calc (puro, sem React).
 *
 * Convenções (docs/equipe/01-escopo.md, seção 4):
 * - Capitalização mensal; aporte no FIM de cada mês (postecipado).
 * - Taxa equivalente: nunca dividir a taxa anual por 12.
 * - Cálculo em double, sem arredondar; arredondamento só na exibição.
 * - Taxas são frações (0.1 = 10%).
 */

export type RateUnit = 'year' | 'month';
export type PeriodUnit = 'years' | 'months';

/** Teto de simulação: 100 anos. */
export const MAX_MONTHS = 1200;

/** Um ponto da série mensal. O índice 0 é o mês 0 (só o valor inicial). */
export interface MonthPoint {
  month: number;
  /** Patrimônio no fim do mês. */
  balance: number;
  /** Valor inicial + aportes acumulados. */
  invested: number;
  /** Juros acumulados (balance − invested). */
  interest: number;
  /** Juros ganhos neste mês. */
  monthInterest: number;
  /** Aporte feito neste mês. */
  contribution: number;
}

export interface SimulationInput {
  initial: number;
  monthly: number;
  /** Taxa mensal (fração). */
  monthlyRate: number;
  months: number;
}

export interface YearRow {
  year: number;
  month: number;
  contributions: number;
  interest: number;
  invested: number;
  totalInterest: number;
  balance: number;
}

/* ---------------------------- Taxas ---------------------------- */

/** i_m = (1 + i_a)^(1/12) − 1 */
export function annualToMonthly(annual: number): number {
  return Math.pow(1 + annual, 1 / 12) - 1;
}

/** i_a = (1 + i_m)^12 − 1 */
export function monthlyToAnnual(monthly: number): number {
  return Math.pow(1 + monthly, 12) - 1;
}

/** Converte uma taxa (fração) na unidade informada para taxa mensal. */
export function toMonthlyRate(rate: number, unit: RateUnit): number {
  return unit === 'year' ? annualToMonthly(rate) : rate;
}

/** Converte uma taxa (fração) na unidade informada para taxa anual. */
export function toAnnualRate(rate: number, unit: RateUnit): number {
  return unit === 'year' ? rate : monthlyToAnnual(rate);
}

/** Taxa real anual: r_a = (1 + i_a) / (1 + π_a) − 1 */
export function realAnnualRate(nominalAnnual: number, inflationAnnual: number): number {
  return (1 + nominalAnnual) / (1 + inflationAnnual) - 1;
}

/** Converte um prazo para meses. */
export function toMonths(period: number, unit: PeriodUnit): number {
  return unit === 'years' ? Math.round(period * 12) : Math.round(period);
}

/* ---------------------------- Motor ---------------------------- */

/**
 * Simulação mês a mês (motor único, seção 4.3).
 * Retorna `months + 1` pontos (mês 0 a mês N).
 */
export function simulate({ initial, monthly, monthlyRate, months }: SimulationInput): MonthPoint[] {
  const n = Math.max(0, Math.min(MAX_MONTHS, Math.floor(months)));
  const points: MonthPoint[] = [
    { month: 0, balance: initial, invested: initial, interest: 0, monthInterest: 0, contribution: 0 },
  ];
  let balance = initial;
  for (let m = 1; m <= n; m++) {
    const monthInterest = balance * monthlyRate;
    balance = balance + monthInterest + monthly;
    const invested = initial + monthly * m;
    points.push({
      month: m,
      balance,
      invested,
      interest: balance - invested,
      monthInterest,
      contribution: monthly,
    });
  }
  return points;
}

/** Fórmula fechada (oráculo de teste). FV(n) = P(1+i)^n + A((1+i)^n − 1)/i; i = 0 → P + A·n. */
export function futureValueClosedForm(initial: number, monthly: number, monthlyRate: number, months: number): number {
  if (monthlyRate === 0) return initial + monthly * months;
  const g = Math.pow(1 + monthlyRate, months);
  return initial * g + (monthly * (g - 1)) / monthlyRate;
}

/**
 * Variante "aportes fixos nominais" (seção 4.7): deflaciona cada ponto por (1 + π_m)^m.
 * O total investido também é deflacionado mês a mês.
 */
export function deflateSeries(points: MonthPoint[], monthlyInflation: number): MonthPoint[] {
  let investedReal = points[0]?.invested ?? 0;
  return points.map((p) => {
    const factor = Math.pow(1 + monthlyInflation, p.month);
    if (p.month > 0) investedReal += p.contribution / factor;
    const balance = p.balance / factor;
    return {
      month: p.month,
      balance,
      invested: investedReal,
      interest: balance - investedReal,
      monthInterest: p.monthInterest / factor,
      contribution: p.contribution / factor,
    };
  });
}

/* ------------------------ Meta (modo A) ------------------------ */

export type ReachResult =
  | { status: 'already'; month: 0 }
  | { status: 'reached'; month: number }
  | { status: 'notReached'; month: null; balanceAtMax: number };

/**
 * Primeiro mês m com saldo_m ≥ alvo (seção 4.4).
 * Alvo ≤ valor inicial → mês 0 ("já atingida"). Sem atingir até 1.200 → "não atingida".
 */
export function findReachMonth(
  input: Omit<SimulationInput, 'months'> & { target: number; maxMonths?: number },
): ReachResult {
  const { initial, monthly, monthlyRate, target } = input;
  const maxMonths = input.maxMonths ?? MAX_MONTHS;
  if (target <= initial) return { status: 'already', month: 0 };
  let balance = initial;
  for (let m = 1; m <= maxMonths; m++) {
    balance = balance + balance * monthlyRate + monthly;
    if (balance >= target) return { status: 'reached', month: m };
  }
  return { status: 'notReached', month: null, balanceAtMax: balance };
}

/* ------------------------ Meta (modo B) ------------------------ */

/**
 * Aporte mensal necessário para atingir o alvo em N meses (seção 4.5).
 * Retorna o valor bruto da fórmula (pode ser ≤ 0; quem exibe decide mostrar 0).
 */
export function requiredMonthlyContribution(initial: number, monthlyRate: number, target: number, months: number): number {
  if (months <= 0) return Number.NaN;
  if (monthlyRate === 0) return (target - initial) / months;
  const g = Math.pow(1 + monthlyRate, months);
  return ((target - initial * g) * monthlyRate) / (g - 1);
}

/* ------------------------ Renda passiva ------------------------ */

/** Renda mensal = patrimônio × s / 12 (s = taxa de retirada anual, fração). */
export function monthlyIncome(wealth: number, withdrawalRate: number): number {
  return (wealth * withdrawalRate) / 12;
}

/** Patrimônio necessário = renda × 12 / s. */
export function requiredWealth(desiredMonthlyIncome: number, withdrawalRate: number): number {
  return (desiredMonthlyIncome * 12) / withdrawalRate;
}

/* --------------------------- Tabela --------------------------- */

/** Agrupa a série mensal por ano. Um ano parcial (ex.: 18 meses) vira a última linha. */
export function yearlyRows(points: MonthPoint[]): YearRow[] {
  const rows: YearRow[] = [];
  const last = points.length - 1;
  let contributions = 0;
  let interest = 0;
  for (let i = 1; i <= last; i++) {
    const p = points[i];
    contributions += p.contribution;
    interest += p.monthInterest;
    if (p.month % 12 === 0 || i === last) {
      rows.push({
        year: Math.ceil(p.month / 12),
        month: p.month,
        contributions,
        interest,
        invested: p.invested,
        totalInterest: p.interest,
        balance: p.balance,
      });
      contributions = 0;
      interest = 0;
    }
  }
  return rows;
}

/* -------------------------- Inflação -------------------------- */

export interface RateContext {
  /** Taxa nominal (fração) na unidade informada. */
  rate: number;
  rateUnit: RateUnit;
  /** Liga "valores de hoje" (aportes reajustados pela inflação). */
  todayValues: boolean;
  /** Inflação anual (fração). */
  inflation: number;
}

/**
 * Taxa mensal efetiva usada pelo motor: nominal, ou real quando "valores de hoje" está ligado
 * (aportes reajustados ⇒ basta rodar o motor com a taxa real; seção 4.7).
 */
export function effectiveMonthlyRate(ctx: RateContext): number {
  const nominalAnnual = toAnnualRate(ctx.rate, ctx.rateUnit);
  if (!ctx.todayValues) return toMonthlyRate(ctx.rate, ctx.rateUnit);
  return annualToMonthly(realAnnualRate(nominalAnnual, ctx.inflation));
}

/** Valor nominal equivalente a um valor em dinheiro de hoje após N meses: real × (1+π_a)^(N/12). */
export function nominalEquivalent(realValue: number, inflationAnnual: number, months: number): number {
  return realValue * Math.pow(1 + inflationAnnual, months / 12);
}

/**
 * Pontos para o gráfico: ≤ 36 meses, todos; acima disso, um por ano + o último mês + meses extras
 * (ex.: o mês exato de cruzamento da meta).
 */
export function samplePoints<T extends { month: number }>(points: T[], extraMonths: number[] = []): T[] {
  if (points.length <= 37) return points;
  const last = points[points.length - 1].month;
  const keep = new Set<number>(extraMonths);
  keep.add(last);
  return points.filter((p) => p.month % 12 === 0 || keep.has(p.month));
}
