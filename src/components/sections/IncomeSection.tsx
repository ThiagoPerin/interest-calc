'use client';

import { useId, useMemo } from 'react';
import { ChartCard } from '@/components/charts/ChartCard';
import { LazyAreaTimeChart } from '@/components/charts/LazyCharts';
import { MoneyField, PeriodField, RateField } from '@/components/forms/Fields';
import { SectionFrame } from '@/components/layout/SectionFrame';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HeroCard } from '@/components/ui/HeroCard';
import { MetricCard, MetricGroup } from '@/components/ui/MetricCard';
import { NumberField } from '@/components/ui/NumberField';
import { PremiseNote } from '@/components/ui/PremiseNote';
import { Slider } from '@/components/ui/Slider';
import { StateCard } from '@/components/ui/StateCard';
import { TodayBadge } from '@/components/ui/TodayBadge';
import { useNow } from '@/hooks/useClient';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useI18n } from '@/i18n/I18nProvider';
import { passiveIncome } from '@/lib/analysis';
import { samplePoints } from '@/lib/finance';
import { formatCompactCurrency, formatCurrency, formatDuration, formatMonthYear, formatPercent, monthToDate } from '@/lib/format';
import { LIMITS, resolveField } from '@/lib/validation';
import { FIELD_IDS, inflationCheck, invalidIds, monthlyRateOf, monthsOf, must, realRatePercent, type FieldCheck } from '@/state/derive';
import { useInputs } from '@/state/InputsProvider';
import { periodSpec, rateSpec, type Inputs } from '@/state/inputs';
import { InvalidResult, NegativeRealWarning } from './ResultStates';
import { SectionGrid } from './SectionGrid';

const INCOME = 'var(--color-chart-interest)';

function checksFor(i: Inputs): FieldCheck[] {
  return [
    { id: FIELD_IDS.incomeDesired, value: i.incomeDesired, spec: LIMITS.desiredIncome },
    { id: FIELD_IDS.withdrawal, value: i.withdrawal, spec: LIMITS.withdrawal },
    { id: FIELD_IDS.period, value: i.period, spec: periodSpec(i.periodUnit) },
    { id: FIELD_IDS.initial, value: i.initial, spec: LIMITS.initial },
    { id: FIELD_IDS.monthly, value: i.monthly, spec: LIMITS.monthly },
    { id: FIELD_IDS.rate, value: i.rate, spec: rateSpec(i.rateUnit) },
    ...inflationCheck(i),
  ];
}

/** Renda passiva: "Quando vivo de renda?" (01-escopo.md 3.3, 02-design.md 5.3). */
export function IncomeSection() {
  const { locale, m, t } = useI18n();
  const { inputs, update } = useInputs();
  const d = useDebouncedValue(inputs);
  const now = useNow();
  const formTitleId = useId();
  const today = d.todayValues;
  const money = (v: number) => formatCurrency(v, locale);
  const pct = (v: number) => formatPercent(v, locale);

  const computed = useMemo(() => {
    const invalid = invalidIds(checksFor(d));
    if (invalid.length) return { invalid } as const;
    const periodMonths = monthsOf(d.period, d.periodUnit);
    return {
      invalid: null,
      periodMonths,
      desired: must(d.incomeDesired, LIMITS.desiredIncome),
      result: passiveIncome({
        initial: must(d.initial, LIMITS.initial),
        monthly: must(d.monthly, LIMITS.monthly),
        monthlyRate: monthlyRateOf(d, must(d.rate, rateSpec(d.rateUnit)), d.rateUnit),
        desiredIncome: must(d.incomeDesired, LIMITS.desiredIncome),
        withdrawalRate: must(d.withdrawal, LIMITS.withdrawal) / 100,
        periodMonths,
      }),
    } as const;
  }, [d]);

  // Atalho "usar minha taxa real": vale só dentro da faixa do campo (1% a 15%).
  const realLive = realRatePercent(inputs);
  const realRounded = realLive === undefined ? undefined : Math.round(realLive * 100) / 100;
  const realOutOfRange = realRounded !== undefined && (realRounded < LIMITS.withdrawal.min || realRounded > LIMITS.withdrawal.max);
  const withdrawalLive = resolveField(inputs.withdrawal, LIMITS.withdrawal);

  const form = (
    <Card title={m.income.inputsTitle} titleId={formTitleId} subtitle={m.inputs.shared}>
      <div className="space-y-4">
        <MoneyField
          id={FIELD_IDS.incomeDesired}
          label={m.field.desiredIncome}
          kind="desiredIncome"
          suffix={m.units.perMonth}
          value={inputs.incomeDesired}
          onChange={(incomeDesired) => update({ incomeDesired })}
        />
        <div>
          <NumberField
            id={FIELD_IDS.withdrawal}
            layout="inline"
            className="justify-between"
            label={m.field.withdrawal}
            suffix="%"
            value={inputs.withdrawal}
            onChange={(withdrawal) => update({ withdrawal })}
            spec={LIMITS.withdrawal}
            kind="percent"
          />
          <Slider
            id={`${FIELD_IDS.withdrawal}-slider`}
            label={m.field.withdrawal}
            min={LIMITS.withdrawal.min}
            max={LIMITS.withdrawal.max}
            step={0.25}
            value={withdrawalLive ?? 4}
            onChange={(withdrawal) => update({ withdrawal })}
            valueText={t(m.field.withdrawalValue, { x: pct(withdrawalLive ?? 4) })}
            marks={[3, 4, 6]}
            formatMark={(v) => pct(v)}
          />
          {realRounded !== undefined && (
            <div className="mt-1">
              <Button
                className="-ml-3"
                disabled={realOutOfRange}
                aria-describedby={realOutOfRange ? `${FIELD_IDS.withdrawal}-real-help` : undefined}
                onClick={() => update({ withdrawal: realRounded })}
              >
                {t(m.field.useRealRate, { x: pct(realRounded) })}
              </Button>
              {realOutOfRange && (
                <p id={`${FIELD_IDS.withdrawal}-real-help`} className="text-footnote text-text-secondary">
                  {realRounded < LIMITS.withdrawal.min ? m.field.realRateTooLow : m.field.realRateTooHigh}
                </p>
              )}
            </div>
          )}
          <PremiseNote>{m.income.premise}</PremiseNote>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <PeriodField id={FIELD_IDS.period} value={inputs.period} unit={inputs.periodUnit} onChange={update} />
          <MoneyField id={FIELD_IDS.initial} label={m.field.initial} value={inputs.initial} onChange={(initial) => update({ initial })} />
          <MoneyField
            id={FIELD_IDS.monthly}
            label={m.field.monthly}
            kind="monthly"
            value={inputs.monthly}
            onChange={(monthly) => update({ monthly })}
          />
          <RateField id={FIELD_IDS.rate} value={inputs.rate} unit={inputs.rateUnit} onChange={update} />
        </div>
      </div>
    </Card>
  );

  const nominalCard = !inputs.todayValues && (
    <StateCard
      variant="info"
      title={m.state.nominalTitle}
      action={{ label: m.state.nominalAction, onClick: () => update({ todayValues: true }) }}
    >
      {m.state.nominalBody}
    </StateCard>
  );

  let results: React.ReactNode;
  if (computed.invalid) {
    results = (
      <>
        {nominalCard}
        <InvalidResult label={t(m.income.heroLabel, { income: '…' })} invalid={computed.invalid} />
        <ChartCard title={m.chart.income} today={today} ariaLabel={m.chart.noData} empty>
          {null}
        </ChartCard>
      </>
    );
  } else {
    const { result, desired, periodMonths } = computed;
    const { reach, points } = result;
    const label = t(m.income.heroLabel, { income: money(desired) });
    const badge = today ? <TodayBadge onHero /> : undefined;
    const real = realRatePercent(d);
    let hero: React.ReactNode;
    let state: React.ReactNode = null;
    if (reach.status === 'reached') {
      const date = now ? formatMonthYear(monthToDate(reach.month, now), locale) : null;
      const wealth = t(m.income.heroSub, { v: money(result.wealthNeeded) });
      hero = (
        <HeroCard
          label={label}
          value={formatDuration(reach.month, locale)}
          badge={badge}
          sub={date ? `≈ ${date} · ${wealth}` : wealth}
        />
      );
    } else if (reach.status === 'already') {
      hero = <HeroCard label={label} value={m.hero.now} badge={badge} />;
      state = (
        <StateCard variant="success" title={m.state.reachedTitle}>
          {m.state.incomeReachedBody}
        </StateCard>
      );
    } else {
      hero = <HeroCard label={label} value={m.hero.moreThan100} badge={badge} />;
      state = (
        <StateCard variant="warning" title={m.state.incomeNotReachedTitle}>
          {t(m.state.incomeNotReachedBody, { v: money(points[points.length - 1].income) })}
        </StateCard>
      );
    }
    const crossMonth = reach.status === 'reached' ? reach.month : undefined;
    const data = samplePoints(points, [crossMonth ?? 0, periodMonths]).map((p) => ({ month: p.month, income: p.income }));
    const periodLabel = formatDuration(periodMonths, locale);
    const targetLabel = t(m.chart.incomeLine, { v: formatCompactCurrency(desired, locale) });

    results = (
      <>
        {nominalCard}
        {today && real !== undefined && real < 0 && <NegativeRealWarning />}
        {hero}
        {state}
        <MetricGroup>
          <MetricCard label={m.income.needed} value={money(result.wealthNeeded)} />
          <MetricCard
            label={t(m.income.atPeriod, { n: periodLabel })}
            value={`${money(result.incomeAtPeriod)}${m.units.perMonth}`}
            swatch={INCOME}
          />
        </MetricGroup>
        <ChartCard
          title={m.chart.income}
          today={today}
          ariaLabel={t(m.chart.ariaIncome, { target: money(desired) })}
          legend={[
            { label: m.chart.incomeSeries, color: INCOME, shape: 'area' },
            { label: targetLabel, color: 'var(--color-chart-target)', shape: 'line', dash: '6 4' },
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
            today={today}
            tooltipSuffix={m.units.perMonth}
            series={[{ key: 'income', name: m.chart.incomeSeries, color: INCOME, shape: 'area', fillOpacity: 0.24 }]}
            target={{ value: desired, label: targetLabel }}
            marker={
              crossMonth !== undefined
                ? { month: crossMonth, value: points[crossMonth].income, label: formatDuration(crossMonth, locale, 'short') }
                : undefined
            }
          />
        </ChartCard>
      </>
    );
  }

  return (
    <SectionFrame title={m.sections.income.title} question={m.sections.income.question}>
      <SectionGrid inputs={form} results={results} />
    </SectionFrame>
  );
}
