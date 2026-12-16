import { cn } from '@/lib/cn';

/** Altura reservada dos gráficos: 240/320px (Comparar: 280/360) para evitar salto de layout. */
export const CHART_HEIGHT = 'h-60 md:h-80';
export const CHART_HEIGHT_COMPARE = 'h-[280px] md:h-[360px]';

/** Skeleton enquanto o Recharts carrega (só no cliente). */
export function ChartSkeleton({ className = CHART_HEIGHT, label }: { className?: string; label?: string }) {
  return (
    <div role="img" aria-label={label} aria-busy="true" className={cn('relative overflow-hidden rounded-md bg-fill', className)}>
      <div className="absolute inset-0 flex flex-col justify-evenly px-4" aria-hidden="true">
        <span className="h-px bg-separator" />
        <span className="h-px bg-separator" />
        <span className="h-px bg-separator" />
      </div>
      <div className="skeleton-shimmer absolute inset-0" aria-hidden="true" />
    </div>
  );
}
