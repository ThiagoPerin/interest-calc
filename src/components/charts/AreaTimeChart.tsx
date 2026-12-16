'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useI18n } from '@/i18n/I18nProvider';
import { formatCompactCurrency } from '@/lib/format';
import { ChartTooltip, type TooltipSeries } from './ChartTooltip';
import { AXIS_TICK, CHART_MARGIN, monthTicks, useMountAnimation } from './chartUtils';

export interface AreaSeries extends TooltipSeries {
  fillOpacity: number;
}

export interface AreaTimeChartProps {
  data: Record<string, number>[];
  series: AreaSeries[];
  stacked?: boolean;
  totalKey?: string;
  today: boolean;
  /** Linha horizontal tracejada (meta / renda desejada). */
  target?: { value: number; label: string };
  /** Ponto de cruzamento com a meta. */
  marker?: { month: number; value: number; label: string };
  tooltipSuffix?: string;
}

/**
 * Gráfico de área no tempo (Calculadora, Meta e Renda). Cores via var(--color-chart-*),
 * então o tema troca sem lógica extra. Carregado só no cliente (ver LazyCharts).
 */
export default function AreaTimeChart({
  data,
  series,
  stacked = false,
  totalKey,
  today,
  target,
  marker,
  tooltipSuffix,
}: AreaTimeChartProps) {
  const { locale, m } = useI18n();
  const animate = useMountAnimation();
  const lastMonth = data.length ? data[data.length - 1].month : 0;
  const { ticks, inYears } = monthTicks(lastMonth);
  const yMax = (dataMax: number) => Math.max(dataMax, target ? target.value * 1.08 : 0, 1);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={CHART_MARGIN} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
            <XAxis
              dataKey="month"
              type="number"
              domain={[0, lastMonth]}
              ticks={ticks}
              tickFormatter={(v: number) => String(inYears ? v / 12 : v)}
              tickLine={false}
              axisLine={{ stroke: 'var(--color-chart-grid)' }}
              tick={AXIS_TICK}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={64}
              tickCount={5}
              domain={[0, yMax]}
              tickFormatter={(v: number) => formatCompactCurrency(v, locale)}
              tick={AXIS_TICK}
            />
            <Tooltip
              cursor={{ stroke: 'var(--color-text-tertiary)', strokeWidth: 1 }}
              allowEscapeViewBox={{ x: false, y: true }}
              content={({ active, payload }) => (
                <ChartTooltip
                  active={active}
                  row={payload?.[0]?.payload as Record<string, number> | undefined}
                  series={series}
                  totalKey={totalKey}
                  today={today}
                  suffix={tooltipSuffix}
                />
              )}
            />
            {series.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stackId={stacked ? '1' : undefined}
                stroke={s.color}
                strokeWidth={2}
                fill={s.color}
                fillOpacity={s.fillOpacity}
                isAnimationActive={animate}
                animationDuration={400}
                animationEasing="ease-out"
              />
            ))}
            {target && (
              <ReferenceLine
                y={target.value}
                stroke="var(--color-chart-target)"
                strokeWidth={1.5}
                strokeDasharray="6 4"
                label={{
                  value: target.label,
                  position: 'insideTopRight',
                  fill: 'var(--color-chart-target)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
            )}
            {marker && (
              <ReferenceLine
                x={marker.month}
                stroke="var(--color-text-tertiary)"
                strokeDasharray="2 3"
                label={{ value: marker.label, position: 'insideBottomLeft', fill: 'var(--color-chart-axis)', fontSize: 12 }}
              />
            )}
            {marker && (
              <ReferenceDot
                x={marker.month}
                y={marker.value}
                r={6}
                fill="var(--color-chart-marker)"
                stroke="var(--color-surface)"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p aria-hidden="true" className="pr-4 text-right text-caption text-text-secondary">
        {inYears ? m.chart.years : m.chart.months}
      </p>
    </div>
  );
}
