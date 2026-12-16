'use client';

import { useId } from 'react';
import { Card } from '@/components/ui/Card';
import { CHART_HEIGHT } from '@/components/ui/ChartSkeleton';
import { TodayBadge } from '@/components/ui/TodayBadge';
import { useI18n } from '@/i18n/I18nProvider';
import { ChartLegend, type LegendItem } from './ChartLegend';

/** Card de gráfico: título (+ selo), legenda, área de altura reservada e notas. */
export function ChartCard({
  title,
  today,
  legend,
  ariaLabel,
  notes,
  empty = false,
  heightClass = CHART_HEIGHT,
  children,
}: {
  title: string;
  today: boolean;
  legend?: LegendItem[];
  ariaLabel: string;
  notes?: React.ReactNode;
  empty?: boolean;
  heightClass?: string;
  children: React.ReactNode;
}) {
  const { m } = useI18n();
  const titleId = useId();
  return (
    <Card title={title} titleId={titleId} badge={today ? <TodayBadge /> : undefined}>
      {empty ? (
        <p className={`flex items-center justify-center rounded-md bg-fill text-subheadline text-text-secondary ${heightClass}`}>
          {m.chart.noData}
        </p>
      ) : (
        <>
          {legend && <ChartLegend items={legend} />}
          <div role="img" aria-label={ariaLabel} className={heightClass}>
            {children}
          </div>
        </>
      )}
      {notes}
    </Card>
  );
}
