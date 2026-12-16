/** Card de métrica secundária com amostra da cor da série do gráfico. */
export function MetricCard({ label, value, swatch, sub }: { label: string; value: string; swatch?: string; sub?: string }) {
  return (
    <div className="card min-w-0 p-4">
      <p className="flex items-center gap-2 text-footnote text-text-secondary">
        {swatch && <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: swatch }} />}
        {label}
      </p>
      <p className="num mt-1 truncate text-title2" title={value}>
        {value}
      </p>
      {sub && <p className="mt-1 text-footnote text-text-secondary">{sub}</p>}
    </div>
  );
}

/** Grupo de 2 ou 3 métricas: 1 coluna < 640px, lado a lado a partir daí. */
export function MetricGroup({ children, columns = 2 }: { children: React.ReactNode; columns?: 2 | 3 }) {
  return (
    <div className={columns === 3 ? 'grid gap-4 sm:grid-cols-3 lg:gap-6' : 'grid gap-4 sm:grid-cols-2 lg:gap-6'}>
      {children}
    </div>
  );
}
