import { cn } from '@/lib/cn';

type Variant = 'filled' | 'tinted' | 'plain' | 'destructive';

const VARIANTS: Record<Variant, string> = {
  filled:
    'bg-accent-fill font-semibold text-text-on-accent [@media(hover:hover)]:hover:bg-accent-fill-hover active:bg-accent-fill-press',
  tinted: 'bg-accent-tint font-semibold text-accent',
  plain: 'font-medium text-accent [@media(hover:hover)]:hover:bg-accent-tint',
  destructive: 'font-medium text-danger [@media(hover:hover)]:hover:bg-fill',
};

export function Button({
  variant = 'plain',
  className,
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-subheadline',
        'transition-[background-color,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
