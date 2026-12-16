import { Info } from 'lucide-react';

/** Nota de premissa (Footnote, secundária, com ícone Info). */
export function PremiseNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-1.5 text-footnote text-text-secondary">
      <Info size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
