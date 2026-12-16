import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'success' | 'warning' | 'info' | 'danger';

const ICONS = { success: CircleCheck, warning: TriangleAlert, info: Info, danger: CircleAlert };
const BAR: Record<Variant, string> = {
  success: 'border-l-success',
  warning: 'border-l-warning',
  info: 'border-l-info',
  danger: 'border-l-danger',
};
const ICON_COLOR: Record<Variant, string> = {
  success: 'text-success',
  warning: 'text-warning',
  info: 'text-info',
  danger: 'text-danger',
};
/** Fundo: cor do estado a 10% sobre a surface. */
const TINT: Record<Variant, string> = {
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  info: 'bg-info/10',
  danger: 'bg-danger/10',
};

/** Card de estado (02-design.md, 4.10): a cor fica só no ícone e na barra lateral. */
export function StateCard({
  variant,
  title,
  children,
  action,
  role = 'status',
}: {
  variant: Variant;
  title: string;
  children?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  role?: 'status' | 'alert';
}) {
  const Icon = ICONS[variant];
  return (
    <div role={role} className="state-enter card overflow-hidden">
      <div className={cn('border-l-[3px] p-4', BAR[variant], TINT[variant])}>
        <p className="flex items-center gap-2 text-headline text-text-primary">
          <Icon size={18} aria-hidden="true" className={cn('shrink-0', ICON_COLOR[variant])} />
          <span>{title}</span>
        </p>
        {children && <div className="mt-1 text-subheadline text-text-secondary">{children}</div>}
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="-mx-2 mt-1 inline-flex min-h-11 cursor-pointer items-center rounded-md px-2 text-subheadline font-medium text-accent [@media(hover:hover)]:hover:bg-accent-tint"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}
