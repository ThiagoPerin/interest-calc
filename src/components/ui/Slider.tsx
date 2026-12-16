'use client';

/** Slider (02-design.md, 4.4): só para a taxa de retirada. Marcas discretas não clicáveis. */
export function Slider({
  id,
  min,
  max,
  step,
  value,
  onChange,
  valueText,
  labelledBy,
  marks = [],
  formatMark,
}: {
  id: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  valueText: string;
  labelledBy: string;
  marks?: number[];
  formatMark?: (v: number) => string;
}) {
  const clamped = Math.min(max, Math.max(min, value));
  const pct = ((clamped - min) / (max - min)) * 100;
  return (
    <div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        aria-labelledby={labelledBy}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider h-11 w-full cursor-pointer"
        style={{ '--fill': `${pct}%` } as React.CSSProperties}
      />
      {marks.length > 0 && (
        <div aria-hidden="true" className="relative -mt-2 h-4 text-caption text-text-secondary">
          {marks.map((mk) => (
            <span
              key={mk}
              className="num absolute -translate-x-1/2"
              style={{ left: `calc(14px + (100% - 28px) * ${(mk - min) / (max - min)})` }}
            >
              {formatMark ? formatMark(mk) : mk}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
