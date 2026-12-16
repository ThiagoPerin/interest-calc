export interface LegendItem {
  label: string;
  color: string;
  /** "area" (quadrado) ou "line" (segmento com tracejado). */
  shape: 'area' | 'line';
  dash?: string;
}

/** Legenda própria, acima do gráfico (não interativa). */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-footnote text-text-secondary">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-1.5">
          <LegendSwatch {...it} />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

export function LegendSwatch({ color, shape, dash }: Omit<LegendItem, 'label'>) {
  if (shape === 'area') {
    return <span aria-hidden="true" className="inline-block size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />;
  }
  return (
    <svg aria-hidden="true" width="16" height="4" className="shrink-0 overflow-visible">
      <line x1="0" y1="2" x2="16" y2="2" stroke={color} strokeWidth="2.5" strokeDasharray={dash} strokeLinecap="round" />
    </svg>
  );
}
