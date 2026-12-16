'use client';

import { CalendarClock } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';

/** Selo "Valores de hoje" (aparece só com a chave ligada, CA5.6). */
export function TodayBadge({ onHero = false }: { onHero?: boolean }) {
  const { m } = useI18n();
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1 rounded-xs px-2 text-caption font-semibold',
        onHero ? 'bg-hero-badge text-hero-text' : 'bg-accent-tint text-accent',
      )}
    >
      <CalendarClock size={12} aria-hidden="true" />
      {m.badge.today}
    </span>
  );
}
