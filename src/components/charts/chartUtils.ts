'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/useClient';

/** Animação só na montagem (400ms) e nunca com prefers-reduced-motion (02-design.md, 2.7). */
export function useMountAnimation(): boolean {
  const reduced = useReducedMotion();
  const [mounting, setMounting] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setMounting(false), 450);
    return () => clearTimeout(id);
  }, []);
  return mounting && !reduced;
}

/** Ticks do eixo X (em meses): ≤ 36 meses por mês/trimestre; senão em anos (1, 5 ou 10). */
export function monthTicks(lastMonth: number): { ticks: number[]; inYears: boolean } {
  if (lastMonth <= 36) {
    const step = lastMonth <= 12 ? 1 : lastMonth <= 24 ? 3 : 6;
    const ticks = [];
    for (let m = 0; m <= lastMonth; m += step) ticks.push(m);
    return { ticks, inYears: false };
  }
  const years = lastMonth / 12;
  const step = years <= 10 ? 1 : years <= 30 ? 5 : 10;
  const ticks = [];
  for (let y = 0; y * 12 <= lastMonth; y += step) ticks.push(y * 12);
  return { ticks, inYears: true };
}

export const AXIS_TICK = { fill: 'var(--color-chart-axis)', fontSize: 12 } as const;
export const CHART_MARGIN = { top: 8, right: 16, bottom: 0, left: 0 } as const;
