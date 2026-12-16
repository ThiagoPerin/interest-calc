'use client';

import { CircleCheck } from 'lucide-react';
import { useId, useMemo } from 'react';
import { ChartCard } from '@/components/charts/ChartCard';
import { LazyAreaTimeChart } from '@/components/charts/LazyCharts';
import { MoneyField, PeriodField, RateField } from '@/components/forms/Fields';
import { SectionFrame } from '@/components/layout/SectionFrame';
import { Card } from '@/components/ui/Card';
import { HeroCard } from '@/components/ui/HeroCard';
import { MetricCard, MetricGroup } from '@/components/ui/MetricCard';
import { PremiseNote } from '@/components/ui/PremiseNote';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { StateCard } from '@/components/ui/StateCard';
import { TodayBadge } from '@/components/ui/TodayBadge';
import { useNow } from '@/hooks/useClient';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useI18n } from '@/i18n/I18nProvider';
import { goalHow, goalWhen, milestones } from '@/lib/analysis';
import { samplePoints, type MonthPoint } from '@/lib/finance';
import { formatCompactCurrency, formatCurrency, formatDuration, formatMonthYear, monthToDate } from '@/lib/format';
import { LIMITS } from '@/lib/validation';
import {
  FIELD_IDS,
  inflationCheck,
  invalidIds,
  monthlyRateOf,
  monthsOf,
  must,
  realRatePercent,
  type FieldCheck,
} from '@/state/derive';
import { useInputs } from '@/state/InputsProvider';
import { periodSpec, rateSpec, type GoalMode, type Inputs } from '@/state/inputs';
import { InvalidResult, NegativeRealWarning } from './ResultStates';
import { SectionGrid } from './SectionGrid';

const INVESTED = 'var(--color-chart-invested)';
const INTEREST = 'var(--color-chart-interest)';
const PANEL_ID = 'painel-meta';
const TAB_PREFIX = 'aba-meta';

function checksFor(i: Inputs): FieldCheck[] {
  const target = { id: FIELD_IDS.goalTarget, value: i.goalTarget, spec: LIMITS.target };
  const initial = { id: FIELD_IDS.initial, value: i.initial, spec: LIMITS.initial };
  const rate = { id: FIELD_IDS.rate, value: i.rate, spec: rateSpec(i.rateUnit) };
  if (i.goalMode === 'when') {
    return [target, initial, { id: FIELD_IDS.monthly, value: i.monthly, spec: LIMITS.monthly }, rate, ...inflationCheck(i)];
  }
  return [
    target,
    { id: FIELD_IDS.goalPeriod, value: i.goalPeriod, spec: periodSpec(i.goalPeriodUnit) },
    initial,
    rate,
    ...inflationCheck(i),
  ];
}

const toChart = (points: MonthPoint[], extra: number[] = []) =>
  samplePoints(points, extra).map((p) => ({ month: p.month, invested: p.invested, interest: p.interest, balance: p.balance }));

/** Meta de patrimônio: "Quando atinjo?" e "Quanto aportar?" (01-escopo.md 3.2, 02-design.md 5.2). */
export function GoalSection() {
  const { locale, m, t } = useI18n();
  const { inputs, update } = useInputs();
  const debounced = useDebouncedValue(inputs);
  // A troca de modo é imediata; só a digitação espera o debounce.
  const d = useMemo(() => ({ ...debounced, goalMode: inputs.goalMode }), [debounced, inputs.goalMode]);
  const now = useNow();
  const formTitleId = useId();
  const milestonesTitleId = useId();
  const mode = inputs.goalMode;
  const today = d.todayValues;
  const money = (v: number) => formatCurrency(v, locale);
  const real = realRatePercent(d);

  const computed = useMemo(() => {
    const invalid = invalidIds(checksFor(d));
    if (invalid.length) return { invalid } as const;
    const target = must(d.goalTarget, LIMITS.target);
    const initial = must(d.initial, LIMITS.initial);
    const monthlyRate = monthlyRateOf(d, must(d.rate, rateSpec(d.rateUnit)), d.rateUnit);
    if (d.goalMode === 'when') {
      const monthly = must(d.monthly, LIMITS.monthly);
      return {
        invalid: null,
        mode: 'when',
        target,
        when: goalWhen({ initial, monthly, monthlyRate, target }),
        milestones: milestones({ initial, monthly, monthlyRate, target }),
      } as const;
    }
    const months = monthsOf(d.goalPeriod, d.goalPeriodUnit);
    return { invalid: null, mode: 'how', target, months, how: goalHow({ initial, monthlyRate, target, months }) } as const;
  }, [d]);

  const series = [
    { key: 'invested', name: m.chart.invested, color: INVESTED, shape: 'area' as const, fillOpacity: 0.28 },
    { key: 'interest', name: m.chart.interest, color: INTEREST, shape: 'area' as const, fillOpacity: 0.4 },
  ];
  const legend = (target: number) => [
    { label: m.chart.invested, color: INVESTED, shape: 'area' as const },
    { label: m.chart.interest, color: INTEREST, shape: 'area' as const },
    { label: t(m.chart.goalLine, { v: formatCompactCurrency(target, locale) }), color: 'var(--color-chart-target)', shape: 'line' as const, dash: '6 4' },
  ];
  const notes = (
    <>
      <PremiseNote>{m.note.gross}</PremiseNote>
      {today && <PremiseNote>{m.global.premise}</PremiseNote>}
    </>
  );
  const dateOf = (month: number) => (now ? formatMonthYear(monthToDate(month, now), locale) : null);

  const form = (
    <Card title={m.goal.inputsTitle} titleId={formTitleId} subtitle={m.inputs.shared}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <MoneyField
          id={FIELD_IDS.goalTarget}
          label={m.field.goal}
          kind="target"
          value={inputs.goalTarget}
          onChange={(goalTarget) => update({ goalTarget })}
        />
        {mode === 'how' && (
          <PeriodField
            id={FIELD_IDS.goalPeriod}
            value={inputs.goalPeriod}
            unit={inputs.goalPeriodUnit}
            onChange={({ period, periodUnit }) => update({ goalPeriod: period, goalPeriodUnit: periodUnit })}
          />
        )}
        <MoneyField id={FIELD_IDS.initial} label={m.field.initial} value={inputs.initial} onChange={(initial) => update({ initial })} />
        {mode === 'when' && (
          <MoneyField
            id={FIELD_IDS.monthly}
            label={m.field.monthly}
            kind="monthly"
            value={inputs.monthly}
            onChange={(monthly) => update({ monthly })}
          />
        )}
        <RateField id={FIELD_IDS.rate} value={inputs.rate} unit={inputs.rateUnit} onChange={update} />
      </div>
      {mode === 'how' && <p className="mt-3 text-footnote text-text-secondary">{m.goal.contribCalculated}</p>}
    </Card>
  );

  let results: React.ReactNode;
  if (computed.invalid) {
    results = (
      <>
        <InvalidResult label={t(m.goal.heroLabel, { target: '…' })} invalid={computed.invalid} />
        <ChartCard title={m.chart.toGoal} today={today} ariaLabel={m.chart.noData} empty>
          {null}
        </ChartCard>
      </>
    );
  } else if (computed.mode === 'when') {
    const { target, when } = computed;
    const { reach } = when;
    const label = t(today ? m.goal.heroLabelToday : m.goal.heroLabel, { target: money(target) });
    const crossMonth = reach.status === 'reached' ? reach.month : undefined;
    let hero: React.ReactNode;
    let state: React.ReactNode = null;
    if (reach.status === 'reached') {
      const date = dateOf(reach.month);
      hero = (
        <HeroCard
          label={label}
          value={formatDuration(reach.month, locale)}
          badge={today ? <TodayBadge onHero /> : undefined}
          sub={date ? t(m.goal.estimate, { date, n: reach.month }) : t(m.goal.month, { n: reach.month })}
        />
      );
    } else if (reach.status === 'already') {
      hero = <HeroCard label={label} value={m.hero.now} badge={today ? <TodayBadge onHero /> : undefined} />;
      state = (
        <StateCard variant="success" title={m.state.reachedTitle}>
          {m.state.reachedBody}
        </StateCard>
      );
    } else {
      hero = <HeroCard label={label} value={m.hero.moreThan100} badge={today ? <TodayBadge onHero /> : undefined} />;
      state = (
        <StateCard
          variant="warning"
          title={m.state.notReachedTitle}
          action={{ label: m.state.notReachedAction, onClick: () => update({ goalMode: 'how' }) }}
        >
          {t(m.state.notReachedBody, { v: money(reach.balanceAtMax) })}
        </StateCard>
      );
    }
    results = (
      <>
        {today && real !== undefined && real < 0 && <NegativeRealWarning />}
        {hero}
        {state}
        {when.at && (
          <MetricGroup columns={3}>
            <MetricCard label={t(m.goal.balanceAt, { n: when.at.month })} value={money(when.at.balance)} />
            <MetricCard label={m.goal.investedUntil} value={money(when.at.invested)} swatch={INVESTED} />
            <MetricCard label={m.goal.interestUntil} value={money(when.at.interest)} swatch={INTEREST} />
          </MetricGroup>
        )}
        <ChartCard
          title={m.chart.toGoal}
          today={today}
          ariaLabel={t(m.chart.ariaGoal, { target: money(target) })}
          legend={legend(target)}
          notes={notes}
        >
          <LazyAreaTimeChart
            data={toChart(when.points, crossMonth ? [crossMonth] : [])}
            series={series}
            stacked
            totalKey="balance"
            today={today}
            target={{ value: target, label: t(m.chart.goalLine, { v: formatCompactCurrency(target, locale) }) }}
            marker={
              when.at ? { month: when.at.month, value: when.at.balance, label: formatDuration(when.at.month, locale, 'short') } : undefined
            }
          />
        </ChartCard>
        <Card title={m.goal.milestones} titleId={milestonesTitleId} badge={today ? <TodayBadge /> : undefined}>
          <ul className="num divide-y divide-separator">
            {computed.milestones.map((ms) => {
              const r = ms.reach;
              const date = r.status === 'reached' ? dateOf(r.month) : null;
              return (
                <li key={ms.value} className="flex items-center justify-between gap-4 py-2.5 text-subheadline">
                  <span className="font-semibold">{formatCompactCurrency(ms.value, locale)}</span>
                  <span className="flex items-center gap-1.5 text-right text-text-secondary">
                    {r.status === 'already' && (
                      <>
                        <CircleCheck size={16} aria-hidden="true" className="text-success" />
                        {m.goal.milestoneReached}
                      </>
                    )}
                    {r.status === 'reached' && `${formatDuration(r.month, locale, 'short')}${date ? ` · ${date}` : ''}`}
                    {r.status === 'notReached' && m.goal.milestoneNotReached}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      </>
    );
  } else {
    const { target, months, how } = computed;
    const end = how.points[how.points.length - 1];
    const duration = formatDuration(months, locale);
    results = (
      <>
        {today && real !== undefined && real < 0 && <NegativeRealWarning />}
        <HeroCard
          label={t(m.goal.heroLabelB, { target: money(target), n: duration })}
          value={money(how.contribution)}
          valueSuffix={m.goal.perMonth}
          badge={today ? <TodayBadge onHero /> : undefined}
          sub={today ? m.goal.adjusted : undefined}
        />
        {how.noContributionNeeded && (
          <StateCard variant="success" title={how.alreadyReached ? m.state.reachedTitle : m.state.zeroContribTitle}>
            {how.alreadyReached ? m.state.reachedBody : m.state.zeroContribBody}
          </StateCard>
        )}
        <MetricGroup>
          <MetricCard label={m.metric.invested} value={money(end.invested)} swatch={INVESTED} />
          <MetricCard label={m.metric.interest} value={money(end.interest)} swatch={INTEREST} />
        </MetricGroup>
        <ChartCard
          title={m.chart.toGoal}
          today={today}
          ariaLabel={t(m.chart.ariaGoal, { target: money(target) })}
          legend={legend(target)}
          notes={notes}
        >
          <LazyAreaTimeChart
            data={toChart(how.points)}
            series={series}
            stacked
            totalKey="balance"
            today={today}
            target={{ value: target, label: t(m.chart.goalLine, { v: formatCompactCurrency(target, locale) }) }}
          />
        </ChartCard>
      </>
    );
  }

  return (
    <SectionFrame title={m.sections.goal.title} question={m.sections.goal.question}>
      <SegmentedControl<GoalMode>
        semantics="tabs"
        idPrefix={TAB_PREFIX}
        label={m.goal.modeLabel}
        value={mode}
        onChange={(goalMode) => update({ goalMode })}
        className="mb-4 w-full lg:mb-6 lg:w-[360px]"
        options={[
          { value: 'when', label: m.goal.modeWhen, controls: PANEL_ID },
          { value: 'how', label: m.goal.modeHow, controls: PANEL_ID },
        ]}
      />
      <div id={PANEL_ID} role="tabpanel" aria-labelledby={`${TAB_PREFIX}-${mode}`}>
        <SectionGrid inputs={form} results={results} />
      </div>
    </SectionFrame>
  );
}
