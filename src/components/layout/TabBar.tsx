'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/i18n/I18nProvider';
import { SECTIONS, sectionFromPathname, sectionHref } from '@/i18n/routes';
import { cn } from '@/lib/cn';
import { SECTION_ICONS } from './sectionIcons';

/** Tab bar inferior de vidro no mobile (< 768px): 49px + safe area. */
export function TabBar() {
  const { locale, m } = useI18n();
  const active = sectionFromPathname(locale, usePathname());

  return (
    <nav
      aria-label={m.a11y.sections}
      className="material-bar fixed inset-x-0 bottom-0 z-40 border-t border-separator pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-[var(--tabbar-height)]">
        {SECTIONS.map((s) => {
          const Icon = SECTION_ICONS[s];
          const current = s === active;
          return (
            <li key={s} className="flex flex-1">
              <Link
                href={sectionHref(locale, s)}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-sm text-caption',
                  current ? 'font-semibold text-accent' : 'font-medium text-text-secondary',
                )}
              >
                <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                {m.sections[s].nav}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
