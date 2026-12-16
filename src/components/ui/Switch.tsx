'use client';

import { cn } from '@/lib/cn';

/** Chave (02-design.md, 4.3): role="switch", 51×31px visual, área de toque de 44px. */
export function Switch({
  checked,
  onChange,
  labelledBy,
  id,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  labelledBy: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!checked)}
      className="group -m-1.5 inline-flex shrink-0 cursor-pointer items-center rounded-full p-1.5"
    >
      <span
        className={cn(
          'relative inline-block h-[31px] w-[51px] rounded-full transition-colors duration-[var(--duration-base)] ease-[var(--ease-spring)]',
          checked ? 'bg-accent-fill' : 'bg-border-field',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-[2px] left-[2px] size-[27px] rounded-full bg-surface shadow-thumb transition-transform duration-[var(--duration-base)] ease-[var(--ease-spring)]',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}
