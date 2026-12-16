'use client';

import { RotateCcw } from 'lucide-react';
import { useId, useMemo } from 'react';
import { ChartCard } from '@/components/charts/ChartCard';
import { LazyAreaTimeChart } from '@/components/charts/LazyCharts';
import { MoneyField, PeriodField, RateField } from '@/components/forms/Fields';
import { SectionFrame } from '@/components/layout/SectionFrame';
import { YearlyTable } from '@/components/tables/YearlyTable';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HeroCard } from '@/components/ui/HeroCard';
import { MetricCard, MetricGroup } from '@/components/ui/MetricCard';
import { PremiseNote } from '@/components/ui/PremiseNote';
import { TodayBadge } from '@/components/ui/TodayBadge';
import { useNow } from '@/hooks/useClient';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useI18n } from '@/i18n/I18nProvider';
import { nominalEquivalent, samplePoints, simulate, yearlyRows } from '@/lib/finance';
import { formatCurrency, formatDuration, monthToDate } from '@/lib/format';
import { LIMITS, resolveField } from '@/lib/validation';
import { commonChecks, FIELD_IDS, invalidIds, monthlyRateOf, monthsOf, must, realRatePercent } from '@/state/derive';
import { useInputs } from '@/state/InputsProvider';
import { rateSpec } from '@/state/inputs';
import { InvalidResult, NegativeRealWarning } from './ResultStates';
import { SectionGrid } from './SectionGrid';

const INVESTED = 'var(--color-chart-invested)';
const INTEREST = 'var(--color-chart-interest)';

/** Calculadora: "Quanto terei em N anos?" (01-escopo.md 3.1, 02-design.md 5.1). */
export function CalculatorSection() {
  const { locale, m, t } = useI18n();
  const { inputs, update, reset } = useInputs();
  const d = useDebouncedValue(inputs);
  const now = useNow();
  const titleId = useId();

  const result = useMemo(() => {
    const invalid = invalidIds(commonChecks(d, { period: true }));
    if (invalid.length) return { invalid } as const;
    const months = monthsOf(d.period, d.periodUnit);
    const points = simulate({
      initial: must(d.initial, LIMITS.initial),
      monthly: must(d.monthly, LIMITS.monthly),
      monthlyRate: monthlyRateOf(d, must(d.rate, rateSpec(d.rateUnit)), d.rateUnit),
      months,
    });
    return { invalid: null, months, points, rows: yearlyRows(points), end: points[points.length - 1] } as const;
  }, [d]);

  const monthsLive = resolveField(inputs.period, inputs.periodUnit === 'years' ? LIMITS.periodYears : LIMITS.periodMonths);
  const durationLive =
    monthsLive === undefined ? '…' : formatDuration(inputs.periodUnit === 'years' ? monthsLive * 12 : monthsLive, locale);
  const today = d.todayValues;
  const real = realRatePercent(d);
  const money = (v: number) => formatCurrency(v, locale);

  const form = (
    <Card
      title={m.inputs.title}
      titleId={titleId}
      subtitle={m.inputs.shared}
      actions={
        <Button onClick={reset} className="-mr-3">
          <RotateCcw size={16} aria-hidden="true" />
          {m.inputs.reset}
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <MoneyField id={FIELD_IDS.initial} label={m.field.initial} value={inputs.initial} onChange={(initial) => update({ initial })} />
        <MoneyField
          id={FIELD_IDS.monthly}
          label={m.field.monthly}
          kind="monthly"
          value={inputs.monthly}
          onChange={(monthly) => update({ monthly })}
        />
        <RateField id={FIELD_IDS.rate} value={inputs.rate} unit={inputs.rateUnit} onChange={update} />
        <PeriodField id={FIELD_IDS.period} value={inputs.period} unit={inputs.periodUnit} onChange={update} />
      </div>
    </Card>
  );

  let results: React.ReactNode;
  if (result.invalid) {
    const label = t(m.hero.finalValue, { n: durationLive });
    results = (
      <>
        <InvalidResult label={label} invalid={result.invalid} />
        <ChartCard title={m.chart.evolution} today={today} ariaLabel={m.chart.noData} empty>
          {null}
        </ChartCard>
      </>
    );
  } else {
    const { end, months, points, rows } = result;
    const duration = formatDuration(months, locale);
    const lost = end.interest < 0;
    const data = samplePoints(points).map((p) => ({
      month: p.month,
      invested: p.invested,
      interest: p.interest,
      balance: p.balance,
    }));
    const inflation = resolveField(d.inflation, LIMITS.inflation) ?? 0;
    results = (
      <>
        {today && real !== undefined && real < 0 && <NegativeRealWarning />}
        <HeroCard
          label={t(m.hero.finalValue, { n: duration })}
          value={money(end.balance)}
          badge={today ? <TodayBadge onHero /> : undefined}
          sub={
            <>
              {t(lost ? m.hero.finalSubLoss : m.hero.finalSub, { inv: money(end.invested), int: money(Math.abs(end.interest)) })}
              {today && now && (
                <span className="mt-1 block">
                  {t(m.hero.nominalEquiv, {
                    v: money(nominalEquivalent(end.balance, inflation / 100, months)),
                    year: monthToDate(months, now).getFullYear(),
                  })}
                </span>
              )}
            </>
          }
        />
        <MetricGroup>
          <MetricCard label={m.metric.invested} value={money(end.invested)} swatch={INVESTED} />
          <MetricCard label={m.metric.interest} value={money(end.interest)} swatch={INTEREST} />
        </MetricGroup>
        <ChartCard
          title={m.chart.evolution}
          today={today}
          ariaLabel={t(m.chart.ariaEvolution, { from: money(points[0].balance), to: money(end.balance), n: duration })}
          legend={[
            { label: m.chart.invested, color: INVESTED, shape: 'area' },
            { label: m.chart.interest, color: INTEREST, shape: 'area' },
          ]}
          notes={
            <>
              <PremiseNote>{m.note.gross}</PremiseNote>
              {today && <PremiseNote>{m.global.premise}</PremiseNote>}
            </>
          }
        >
          <LazyAreaTimeChart
            data={data}
            stacked
            totalKey="balance"
            today={today}
            series={[
              { key: 'invested', name: m.chart.invested, color: INVESTED, shape: 'area', fillOpacity: 0.28 },
              { key: 'interest', name: m.chart.interest, color: INTEREST, shape: 'area', fillOpacity: 0.4 },
            ]}
          />
        </ChartCard>
        <YearlyTable rows={rows} today={today} />
      </>
    );
  }

  return (
    <SectionFrame title={m.sections.calculator.title} question={t(m.sections.calculator.question, { n: durationLive })}>
      <SectionGrid inputs={form} results={results} />
    </SectionFrame>
  );
}
