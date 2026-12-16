'use client';

import { CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useI18n } from '@/i18n/I18nProvider';
import { formatCompactCurrency } from '@/lib/format';
import { ChartTooltip, type TooltipSeries } from './ChartTooltip';
import { AXIS_TICK, monthTicks, useMountAnimation } from './chartUtils';

export interface ScenarioLineChartProps {
  data: Record<string, number>[];
  series: TooltipSeries[];
  today: boolean;
}

/** Linhas de patrimônio por cenário (A contínua, B tracejada, C pontilhada) com rótulo no fim. */
export default function ScenarioLineChart({ data, series, today }: ScenarioLineChartProps) {
  const { locale, m } = useI18n();
  const animate = useMountAnimation();
  const lastIndex = data.length - 1;
  const lastMonth = data.length ? data[lastIndex].month : 0;
  const { ticks, inYears } = monthTicks(lastMonth);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 72, bottom: 0, left: 0 }} accessibilityLayer>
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
              domain={[0, 'auto']}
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
                  today={today}
                />
              )}
            />
            {series.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={2.5}
                strokeDasharray={s.dash}
                strokeLinecap="round"
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={animate}
                animationDuration={400}
                animationEasing="ease-out"
              >
                <LabelList
                  dataKey={s.key}
                  content={({ x, y, index }) =>
                    index === lastIndex ? (
                      <text x={Number(x) + 8} y={Number(y)} dy={4} fill={s.color} fontSize={12} fontWeight={600}>
                        {s.name.length > 12 ? `${s.name.slice(0, 11)}…` : s.name}
                      </text>
                    ) : null
                  }
                />
              </Line>
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p aria-hidden="true" className="pr-[72px] text-right text-caption text-text-secondary">
        {inYears ? m.chart.years : m.chart.months}
      </p>
    </div>
  );
}
