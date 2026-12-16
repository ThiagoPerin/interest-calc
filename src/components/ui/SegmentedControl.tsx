'use client';

import { useId, useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

export interface SegmentOption<T extends string> {
  value: T;
  label: React.ReactNode;
  /** Só para semantics="tabs": id do tabpanel controlado. */
  controls?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** "radio": opções de valor (radiogroup). "tabs": modos que trocam conteúdo (tablist). */
  semantics?: 'radio' | 'tabs';
  /** Nome acessível do grupo. */
  label: string;
  className?: string;
  /** Prefixo dos ids dos itens (tabs precisam de id estável para aria-labelledby). */
  idPrefix?: string;
}

/**
 * Segmented control (02-design.md, 4.2): trilho + indicador deslizante, tabindex itinerante,
 * setas ←/→ (e Home/End) movem e selecionam. 32px com ponteiro fino, 44px com toque.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  semantics = 'radio',
  label,
  className,
  idPrefix,
}: SegmentedControlProps<T>) {
  const autoId = useId();
  const prefix = idPrefix ?? autoId;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const isTabs = semantics === 'tabs';

  function select(i: number) {
    const next = (i + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const keys: Record<string, () => void> = {
      ArrowRight: () => select(index + 1),
      ArrowDown: () => select(index + 1),
      ArrowLeft: () => select(index - 1),
      ArrowUp: () => select(index - 1),
      Home: () => select(0),
      End: () => select(options.length - 1),
    };
    const action = keys[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }

  return (
    <SegmentTrack count={options.length} index={index} className={className}>
      <div role={isTabs ? 'tablist' : 'radiogroup'} aria-label={label} className="relative z-10 flex">
        {options.map((o, i) => {
          const selected = i === index;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${prefix}-${o.value}`}
              type="button"
              role={isTabs ? 'tab' : 'radio'}
              aria-checked={isTabs ? undefined : selected}
              aria-selected={isTabs ? selected : undefined}
              aria-controls={isTabs ? o.controls : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={onKeyDown}
              className={segmentItemClass(selected)}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </SegmentTrack>
  );
}

/** Classes de um item do segmented (compartilhadas com a navegação por links). */
export function segmentItemClass(selected: boolean) {
  return cn(
    'flex min-w-0 flex-1 basis-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-3 text-subheadline',
    'h-8 [@media(pointer:coarse)]:h-11',
    'transition-[color,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] active:scale-[0.97]',
    'cursor-pointer select-none',
    selected
      ? 'font-semibold text-text-primary'
      : 'font-medium text-text-secondary [@media(hover:hover)]:hover:text-text-primary',
  );
}

/** Trilho com o indicador (thumb) que desliza até o item ativo. */
export function SegmentTrack({
  count,
  index,
  className,
  children,
}: {
  count: number;
  index: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('relative rounded-md bg-fill-secondary p-0.5', className)}>
      {index >= 0 && (
        <span
          aria-hidden="true"
          className="segment-thumb absolute top-0.5 bottom-0.5 left-0.5 rounded-sm bg-segment-thumb shadow-thumb transition-transform duration-[var(--duration-base)] ease-[var(--ease-spring)]"
          style={{ width: `calc((100% - 4px) / ${count})`, transform: `translateX(${index * 100}%)` }}
        />
      )}
      {children}
    </div>
  );
}
