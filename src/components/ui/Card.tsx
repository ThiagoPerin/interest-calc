import { cn } from '@/lib/cn';

/** Card agrupado (surface, raio 16, padding 16/24) com cabeçalho opcional. */
export function Card({
  title,
  titleId,
  badge,
  actions,
  subtitle,
  className,
  children,
  as: Tag = 'section',
}: {
  title?: React.ReactNode;
  titleId?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  as?: 'section' | 'div';
}) {
  return (
    <Tag className={cn('card p-4 lg:p-6', className)} aria-labelledby={Tag === 'section' && title ? titleId : undefined}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {title && (
              <h2 id={titleId} className="text-title3">
                {title}
              </h2>
            )}
            {badge}
          </div>
          {actions}
        </div>
      )}
      {subtitle && <p className="-mt-2 mb-3 text-footnote text-text-secondary">{subtitle}</p>}
      {children}
    </Tag>
  );
}
