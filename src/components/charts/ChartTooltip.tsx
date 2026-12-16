'use client';

import { TodayBadge } from '@/components/ui/TodayBadge';
import { useNow } from '@/hooks/useClient';
import { useI18n } from '@/i18n/I18nProvider';
import { formatCurrency, formatMonthYear, monthToDate } from '@/lib/format';
import { LegendSwatch } from './ChartLegend';

export interface TooltipSeries {
  key: string;
  name: string;
  color: string;
  shape: 'area' | 'line';
  dash?: string;
}

/** Conteúdo do tooltip: "Ano 10 · dez. de 2036" + linhas com amostra, nome e valor. */
export function ChartTooltip({
  active,
  row,
  series,
  totalKey,
  today,
  suffix = '',
}: {
  active?: boolean;
  row?: Record<string, number>;
  series: TooltipSeries[];
  totalKey?: string;
  today: boolean;
  suffix?: string;
}) {
  const { locale, m, t } = useI18n();
  const now = useNow();
  if (!active || !row) return null;
  const month = row.month;
  const header = month % 12 === 0 ? t(m.chart.tooltipYear, { n: month / 12 }) : t(m.chart.tooltipMonth, { n: month });
  return (
    <div className="num min-w-48 rounded-[12px] bg-surface-elevated p-3 text-footnote text-text-primary shadow-elevated">
      <div className="mb-2 flex flex-wrap items-center gap-2 font-semibold">
        <span>
          {header}
          {now && ` · ${formatMonthYear(monthToDate(month, now), locale)}`}
        </span>
        {today && <TodayBadge />}
      </div>
      <ul className="space-y-1">
        {series
          .filter((s) => row[s.key] !== undefined)
          .map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-text-secondary">
                <LegendSwatch color={s.color} shape={s.shape} dash={s.dash} />
                {s.name}
              </span>
              <span>
                {formatCurrency(row[s.key], locale)}
                {suffix}
              </span>
            </li>
          ))}
      </ul>
      {totalKey && row[totalKey] !== undefined && (
        <p className="mt-2 flex justify-between gap-4 border-t border-separator pt-2 font-semibold">
          <span>{m.chart.total}</span>
          <span>{formatCurrency(row[totalKey], locale)}</span>
        </p>
      )}
    </div>
  );
}
