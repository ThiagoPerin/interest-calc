'use client';

import { Copy, Plus, Trash2 } from 'lucide-react';
import { useId, useMemo } from 'react';
import { ChartCard } from '@/components/charts/ChartCard';
import { LegendSwatch } from '@/components/charts/ChartLegend';
import { LazyScenarioLineChart } from '@/components/charts/LazyCharts';
import { MoneyField, PeriodField, RateField } from '@/components/forms/Fields';
import { SectionFrame } from '@/components/layout/SectionFrame';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CHART_HEIGHT_COMPARE } from '@/components/ui/ChartSkeleton';
import { HeroCard } from '@/components/ui/HeroCard';
import { PremiseNote } from '@/components/ui/PremiseNote';
import { StateCard } from '@/components/ui/StateCard';
import { TodayBadge } from '@/components/ui/TodayBadge';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useI18n } from '@/i18n/I18nProvider';
import { samplePoints, simulate, type MonthPoint } from '@/lib/finance';
import { formatCurrency, formatDuration, formatPercent } from '@/lib/format';
import { LIMITS, resolveField, type FieldValue } from '@/lib/validation';
import { FIELD_IDS, inflationCheck, invalidIds, monthlyRateOf, monthsOf, realRatePercent } from '@/state/derive';
import { useInputs } from '@/state/InputsProvider';
import { periodSpec, rateSpec, type Inputs, type ScenarioInput } from '@/state/inputs';
import {
  allScenarios,
  copyScenario,
  extraScenarios,
  MAX_SCENARIOS,
  MIN_SCENARIOS,
  SCENARIO_COLORS,
  SCENARIO_DASHES,
  SCENARIO_LETTERS,
  type ScenarioView,
} from '@/state/scenarios';
import { InvalidResult, NegativeRealWarning } from './ResultStates';

type ScenarioPatch = Partial<Pick<ScenarioInput, 'name' | 'initial' | 'monthly' | 'rate' | 'rateUnit'>>;

/** ids dos campos de um cenário (o A usa os campos compartilhados). */
function fieldIds(s: ScenarioView) {
  if (s.index === 0) return { initial: FIELD_IDS.initial, monthly: FIELD_IDS.monthly, rate: FIELD_IDS.rate };
  return { initial: `cenario-${s.id}-inicial`, monthly: `cenario-${s.id}-aporte`, rate: `cenario-${s.id}-taxa` };
}

interface ScenarioResult {
  view: ScenarioView;
  points: MonthPoint[] | null;
  invalid: string[];
}

/** Comparar cenários (01-escopo.md 3.4, 02-design.md 5.4). */
export function CompareSection() {
  const { locale, m, t } = useI18n();
  const { inputs, update } = useInputs();
  const d = useDebouncedValue(inputs);
  const periodTitleId = useId();
  const summaryTitleId = useId();
  const today = d.todayValues;
  const money = (v: number) => formatCurrency(v, locale);
  /** Herói com sinal separado do valor: "+ R$ 27.187,24" / "− R$ 1.000,00" (sem cor de erro). */
  const signedHero = (v: number) =>
    formatCurrency(v, locale, { signed: true }).replace(/^-/, '\u2212\u00a0').replace(/^\+/, '+\u00a0');
  const nameOf = (s: Pick<ScenarioView, 'name' | 'index'>) => s.name ?? t(m.compare.scenario, { x: SCENARIO_LETTERS[s.index] });

  const live = allScenarios(inputs);
  const count = live.length;

  function patchScenario(s: ScenarioView, patch: ScenarioPatch) {
    if (s.index === 0) {
      const { name, ...rest } = patch;
      update({ ...rest, ...(name !== undefined ? { scenarioAName: name } : {}) });
      return;
    }
    update((prev: Inputs) => ({
      scenarios: extraScenarios(prev).map((x) => (x.id === s.id ? { ...x, ...patch } : x)),
    }));
  }
  function addCopyOf(s: Pick<ScenarioInput, 'initial' | 'monthly' | 'rate' | 'rateUnit'>) {
    update((prev: Inputs) => {
      const extras = extraScenarios(prev);
      return extras.length + 1 >= MAX_SCENARIOS ? {} : { scenarios: [...extras, copyScenario(s)] };
    });
  }
  function remove(s: ScenarioView) {
    update((prev: Inputs) => {
      const extras = extraScenarios(prev);
      return extras.length + 1 <= MIN_SCENARIOS ? {} : { scenarios: extras.filter((x) => x.id !== s.id) };
    });
  }

  const computed = useMemo(() => {
    const globalInvalid = invalidIds([
      { id: FIELD_IDS.period, value: d.period, spec: periodSpec(d.periodUnit) },
      ...inflationCheck(d),
    ]);
    if (globalInvalid.length) return { globalInvalid } as const;
    const months = monthsOf(d.period, d.periodUnit);
    const results: ScenarioResult[] = allScenarios(d).map((s) => {
      const ids = fieldIds(s);
      const invalid = invalidIds([
        { id: ids.initial, value: s.initial, spec: LIMITS.initial },
        { id: ids.monthly, value: s.monthly, spec: LIMITS.monthly },
        { id: ids.rate, value: s.rate, spec: rateSpec(s.rateUnit) },
      ]);
      if (invalid.length) return { view: s, points: null, invalid };
      const points = simulate({
        initial: resolveField(s.initial, LIMITS.initial)!,
        monthly: resolveField(s.monthly, LIMITS.monthly)!,
        monthlyRate: monthlyRateOf(d, resolveField(s.rate, rateSpec(s.rateUnit))!, s.rateUnit),
        months,
      });
      return { view: s, points, invalid };
    });
    return { globalInvalid: null, months, results } as const;
  }, [d]);

  /* ----------------------------- Entradas ----------------------------- */

  const periodCard = (
    <Card title={m.field.commonPeriod} titleId={periodTitleId} subtitle={m.field.commonPeriodHelp} className="mb-4 lg:mb-6">
      <div className="max-w-sm">
        <PeriodField id={FIELD_IDS.period} value={inputs.period} unit={inputs.periodUnit} onChange={update} />
      </div>
    </Card>
  );

  const scenarioCards = (
    <div className="mb-4 grid gap-4 md:grid-cols-2 lg:mb-6 lg:grid-cols-3 lg:gap-6">
      {live.map((s) => {
        const ids = fieldIds(s);
        const name = nameOf(s);
        const color = SCENARIO_COLORS[s.index];
        return (
          <section
            key={s.id}
            aria-label={name}
            className="card overflow-hidden border-t-[3px] p-4 lg:p-6"
            style={{ borderTopColor: color }}
          >
            <div className="mb-3 flex items-center gap-2">
              <LegendSwatch color={color} shape="line" dash={SCENARIO_DASHES[s.index]} />
              <input
                type="text"
                aria-label={m.compare.scenarioName}
                value={s.name ?? ''}
                placeholder={name}
                maxLength={40}
                onChange={(e) => patchScenario(s, { name: e.target.value === '' ? null : e.target.value })}
                className="h-11 min-w-0 flex-1 rounded-md bg-transparent px-2 text-headline text-text-primary placeholder:text-text-primary focus:bg-fill"
              />
            </div>
            <div className="grid gap-4">
              <MoneyField
                id={ids.initial}
                label={m.field.initial}
                value={s.initial}
                onChange={(initial: FieldValue) => patchScenario(s, { initial })}
              />
              <MoneyField
                id={ids.monthly}
                label={m.field.monthly}
                kind="monthly"
                value={s.monthly}
                onChange={(monthly: FieldValue) => patchScenario(s, { monthly })}
              />
              <RateField id={ids.rate} value={s.rate} unit={s.rateUnit} onChange={(p) => patchScenario(s, p)} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="tinted"
                disabled={count >= MAX_SCENARIOS}
                title={count >= MAX_SCENARIOS ? m.compare.max : undefined}
                onClick={() => addCopyOf(s)}
              >
                <Copy size={16} aria-hidden="true" />
                {m.compare.duplicate}
                <span className="sr-only"> {name}</span>
              </Button>
              {s.index > 0 && (
                <Button
                  variant="destructive"
                  disabled={count <= MIN_SCENARIOS}
                  title={count <= MIN_SCENARIOS ? m.compare.min : undefined}
                  onClick={() => remove(s)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {m.compare.remove}
                  <span className="sr-only"> {name}</span>
                </Button>
              )}
            </div>
            {s.index === 0 && <p className="mt-2 text-footnote text-text-secondary">{m.inputs.shared}</p>}
          </section>
        );
      })}
      {count < MAX_SCENARIOS && (
        <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-field p-4">
          <Button variant="filled" onClick={() => addCopyOf(live[0])}>
            <Plus size={16} aria-hidden="true" />
            {m.compare.add}
          </Button>
          <p className="text-footnote text-text-secondary">{m.compare.max}</p>
        </div>
      )}
    </div>
  );

  /* ---------------------------- Resultados ---------------------------- */

  let results: React.ReactNode;
  if (computed.globalInvalid) {
    results = <InvalidResult label={m.compare.summary} invalid={computed.globalInvalid} />;
  } else {
    const { months, results: rs } = computed;
    const duration = formatDuration(months, locale);
    const a = rs[0];
    const valid = rs.filter((r) => r.points);
    const invalidExtras = rs.filter((r) => !r.points && r.view.index > 0);
    const real = realRatePercent(d);

    if (!a.points || valid.length < 2) {
      const firstInvalid = rs.find((r) => r.invalid.length)?.invalid ?? [];
      results = <InvalidResult label={m.compare.summary} invalid={firstInvalid} />;
    } else {
      const final = (r: ScenarioResult) => r.points![r.points!.length - 1];
      const aFinal = final(a).balance;
      const others = valid.filter((r) => r !== a);
      const best = others.reduce((x, y) => (final(y).balance > final(x).balance ? y : x));
      const diff = final(best).balance - aFinal;
      const diffPct = aFinal > 0 ? (diff / aFinal) * 100 : undefined;
      const labelOf = (r: ScenarioResult) => nameOf(r.view);
      const heroLabel = t(diff > 0 ? m.compare.heroMore : diff < 0 ? m.compare.heroLess : m.compare.heroEqual, {
        b: labelOf(best),
        a: labelOf(a),
        n: duration,
      });

      const sampled = samplePoints(a.points.map((p) => ({ month: p.month })));
      const data = sampled.map(({ month }) => {
        const row: Record<string, number> = { month };
        for (const r of valid) row[`s${r.view.index}`] = r.points![month].balance;
        return row;
      });
      const series = valid.map((r) => ({
        key: `s${r.view.index}`,
        name: labelOf(r),
        color: SCENARIO_COLORS[r.view.index],
        dash: SCENARIO_DASHES[r.view.index],
        shape: 'line' as const,
      }));

      const metrics: { label: string; value: (r: ScenarioResult) => string }[] = [
        { label: m.compare.finalValue, value: (r) => money(final(r).balance) },
        { label: m.metric.invested, value: (r) => money(final(r).invested) },
        { label: m.metric.interest, value: (r) => money(final(r).interest) },
        {
          label: t(m.compare.diff, { a: labelOf(a) }),
          value: (r) => (r === a ? '—' : formatCurrency(final(r).balance - aFinal, locale, { signed: true })),
        },
        {
          label: t(m.compare.diffPercent, { a: labelOf(a) }),
          value: (r) =>
            r === a || aFinal <= 0
              ? '—'
              : formatPercent(((final(r).balance - aFinal) / aFinal) * 100, locale, { signed: true, maxFractionDigits: 1, minFractionDigits: 1 }),
        },
      ];

      results = (
        <>
          {today && real !== undefined && real < 0 && <NegativeRealWarning />}
          {invalidExtras.map((r) => (
            <StateCard key={r.view.id} variant="warning" title={t(m.compare.invalidScenario, { name: labelOf(r) })} />
          ))}
          <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-5">
              <HeroCard
                label={heroLabel}
                value={signedHero(diff)}
                badge={today ? <TodayBadge onHero /> : undefined}
                sub={
                  diffPct === undefined
                    ? undefined
                    : formatPercent(diffPct, locale, { signed: true, maxFractionDigits: 1, minFractionDigits: 1 })
                }
              />
            </div>
            <Card title={m.compare.summary} titleId={summaryTitleId} className="min-w-0 lg:col-span-7" badge={today ? <TodayBadge /> : undefined}>
              <div className="overflow-x-auto">
                <table className="num w-full border-collapse text-right text-footnote lg:text-subheadline">
                  <caption className="sr-only">{m.compare.summary}</caption>
                  <thead>
                    <tr className="text-footnote font-semibold text-text-secondary">
                      <th scope="col" className="sticky left-0 bg-surface py-2 pr-3 text-left font-semibold">
                        <span className="sr-only">{m.compare.metric}</span>
                      </th>
                      {valid.map((r) => (
                        <th key={r.view.id} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <LegendSwatch color={SCENARIO_COLORS[r.view.index]} shape="line" dash={SCENARIO_DASHES[r.view.index]} />
                            {labelOf(r)}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.map((mt) => (
                      <tr key={mt.label} className="border-t border-separator">
                        <th scope="row" className="sticky left-0 bg-surface py-2 pr-3 text-left font-normal whitespace-nowrap text-text-secondary">
                          {mt.label}
                        </th>
                        {valid.map((r) => (
                          <td key={r.view.id} className="px-3 py-2 whitespace-nowrap">
                            {mt.value(r)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
          <ChartCard
            title={m.chart.byScenario}
            today={today}
            ariaLabel={t(m.chart.ariaCompare, { n: duration })}
            legend={series.map((s) => ({ label: s.name, color: s.color, shape: 'line', dash: s.dash }))}
            heightClass={CHART_HEIGHT_COMPARE}
            notes={
              <>
                <PremiseNote>{m.note.gross}</PremiseNote>
                {today && <PremiseNote>{m.global.premise}</PremiseNote>}
              </>
            }
          >
            <LazyScenarioLineChart data={data} series={series} today={today} />
          </ChartCard>
        </>
      );
    }
  }

  return (
    <SectionFrame title={m.sections.compare.title} question={m.sections.compare.question}>
      {periodCard}
      {scenarioCards}
      <div className="space-y-4 lg:space-y-6">{results}</div>
    </SectionFrame>
  );
}
