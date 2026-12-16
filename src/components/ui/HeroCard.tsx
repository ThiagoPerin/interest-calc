import { cn } from '@/lib/cn';

/**
 * Card herói (02-design.md, 4.6): o número principal da tela sobre o gradiente roxo.
 * Só o bloco rótulo + número é aria-live (anuncia o novo resultado depois do debounce).
 */
export function HeroCard({
  label,
  value,
  valueSuffix,
  badge,
  sub,
  empty = false,
  emptyText,
}: {
  label: React.ReactNode;
  value: string;
  valueSuffix?: string;
  badge?: React.ReactNode;
  sub?: React.ReactNode;
  empty?: boolean;
  emptyText?: string;
}) {
  const long = value.length > 14;
  return (
    <div className={cn('hero bg-hero rounded-xl p-6 text-hero-text', empty && 'opacity-50')}>
      <div aria-live="polite" aria-atomic="true">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-subheadline text-hero-text-secondary">{label}</p>
          {badge}
        </div>
        <p className="num mt-1 whitespace-nowrap">
          <span className={long ? 'text-title1' : 'text-hero lg:text-hero-lg'}>{empty ? '—' : value}</span>
          {valueSuffix && !empty && <span className="ml-1 text-title2 text-hero-text-secondary">{valueSuffix}</span>}
        </p>
      </div>
      {(empty ? emptyText : sub) && (
        <p className="mt-2 text-subheadline text-hero-text-secondary">{empty ? emptyText : sub}</p>
      )}
    </div>
  );
}
