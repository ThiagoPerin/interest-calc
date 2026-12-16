'use client';

import dynamic from 'next/dynamic';
import { CHART_HEIGHT, CHART_HEIGHT_COMPARE, ChartSkeleton } from '@/components/ui/ChartSkeleton';

/** Recharts só no cliente (sem SSR), com skeleton que reserva a altura. */
export const LazyAreaTimeChart = dynamic(() => import('./AreaTimeChart'), {
  ssr: false,
  loading: () => <ChartSkeleton className={CHART_HEIGHT} />,
});

export const LazyScenarioLineChart = dynamic(() => import('./ScenarioLineChart'), {
  ssr: false,
  loading: () => <ChartSkeleton className={CHART_HEIGHT_COMPARE} />,
});
