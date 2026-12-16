'use client';

import dynamic from 'next/dynamic';
import { CHART_HEIGHT, ChartSkeleton } from '@/components/ui/ChartSkeleton';

/** Recharts só no cliente (sem SSR), com skeleton que reserva a altura. */
export const LazyAreaTimeChart = dynamic(() => import('./AreaTimeChart'), {
  ssr: false,
  loading: () => <ChartSkeleton className={CHART_HEIGHT} />,
});
