'use client';

import { NumberField } from '@/components/ui/NumberField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useI18n } from '@/i18n/I18nProvider';
import { monthlyToAnnual, annualToMonthly, type PeriodUnit, type RateUnit } from '@/lib/finance';
import { formatPercent } from '@/lib/format';
import { LOCALE_CONFIG } from '@/lib/locale';
import { LIMITS, resolveField, type FieldValue } from '@/lib/validation';
import { periodSpec, rateSpec } from '@/state/inputs';

const round = (v: number, digits: number) => Math.round(v * 10 ** digits) / 10 ** digits;

/** Converte a taxa ao trocar a unidade (10% a.a. → 0,7974% a.m.), para não gerar erro de faixa. */
export function convertRate(value: FieldValue, from: RateUnit, to: RateUnit): FieldValue {
  if (from === to || value === null || Number.isNaN(value)) return value;
  const frac = value / 100;
  return round((to === 'month' ? annualToMonthly(frac) : monthlyToAnnual(frac)) * 100, 4);
}

/** Converte o prazo ao trocar a unidade (10 anos → 120 meses). */
export function convertPeriod(value: FieldValue, from: PeriodUnit, to: PeriodUnit): FieldValue {
  if (from === to || value === null || Number.isNaN(value)) return value;
  return to === 'months' ? Math.round(value * 12) : Math.max(1, Math.round(value / 12));
}

export function MoneyField({
  id,
  label,
  value,
  onChange,
  kind = 'initial',
  suffix,
  help,
}: {
  id: string;
  label: string;
  value: FieldValue;
  onChange: (v: FieldValue) => void;
  kind?: 'initial' | 'monthly' | 'target' | 'desiredIncome';
  suffix?: string;
  help?: React.ReactNode;
}) {
  const { locale } = useI18n();
  const cfg = LOCALE_CONFIG[locale];
  return (
    <NumberField
      id={id}
      label={label}
      srUnit={cfg.currency}
      prefix={cfg.currencySymbol}
      suffix={suffix}
      value={value}
      onChange={onChange}
      spec={LIMITS[kind]}
      kind="money"
      help={help}
    />
  );
}

export function RateField({
  id,
  value,
  unit,
  onChange,
}: {
  id: string;
  value: FieldValue;
  unit: RateUnit;
  onChange: (patch: { rate: FieldValue; rateUnit: RateUnit }) => void;
}) {
  const { locale, m, t } = useI18n();
  const spec = rateSpec(unit);
  const valid = resolveField(value, spec);
  const help =
    valid === undefined
      ? undefined
      : unit === 'year'
        ? t(m.field.rateEquivMonthly, { x: formatPercent(annualToMonthly(valid / 100) * 100, locale) })
        : t(m.field.rateEquivYearly, { x: formatPercent(monthlyToAnnual(valid / 100) * 100, locale) });
  return (
    <NumberField
      id={id}
      label={m.field.rate}
      srUnit={unit === 'year' ? m.global.perYear : m.field.rateMonthly}
      suffix="%"
      value={value}
      onChange={(rate) => onChange({ rate, rateUnit: unit })}
      spec={spec}
      kind="percent"
      help={help}
      accessory={
        <SegmentedControl<RateUnit>
          label={m.field.rateUnit}
          value={unit}
          onChange={(next) => onChange({ rate: convertRate(value, unit, next), rateUnit: next })}
          className="w-44"
          options={[
            { value: 'year', label: m.field.rateYearly },
            { value: 'month', label: m.field.rateMonthly },
          ]}
        />
      }
    />
  );
}

export function PeriodField({
  id,
  label,
  value,
  unit,
  onChange,
}: {
  id: string;
  label?: string;
  value: FieldValue;
  unit: PeriodUnit;
  onChange: (patch: { period: FieldValue; periodUnit: PeriodUnit }) => void;
}) {
  const { m } = useI18n();
  return (
    <NumberField
      id={id}
      label={label ?? m.field.period}
      suffix={unit === 'years' ? m.units.years : m.units.months}
      srUnit={unit === 'years' ? m.units.years : m.units.months}
      value={value}
      onChange={(period) => onChange({ period, periodUnit: unit })}
      spec={periodSpec(unit)}
      kind="integer"
      accessory={
        <SegmentedControl<PeriodUnit>
          label={m.field.periodUnit}
          value={unit}
          onChange={(next) => onChange({ period: convertPeriod(value, unit, next), periodUnit: next })}
          className="w-40"
          options={[
            { value: 'years', label: m.field.periodYears },
            { value: 'months', label: m.field.periodMonths },
          ]}
        />
      }
    />
  );
}
