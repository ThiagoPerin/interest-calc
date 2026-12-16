'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SegmentTrack, segmentItemClass } from '@/components/ui/SegmentedControl';
import { useI18n } from '@/i18n/I18nProvider';
import { SECTIONS, sectionFromPathname, sectionHref } from '@/i18n/routes';
import { cn } from '@/lib/cn';
import { LanguageSwitch } from './LanguageSwitch';
import { Logo } from './Logo';
import { SECTION_ICONS } from './sectionIcons';

/** Barra superior de vidro (52px, sticky). Seções como segmented no desktop (≥ 768px). */
export function NavBar() {
  const { locale, m } = useI18n();
  const active = sectionFromPathname(locale, usePathname());
  const activeIndex = SECTIONS.indexOf(active);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'material-bar sticky top-0 z-40 border-b transition-[border-color] duration-[var(--duration-fast)]',
        scrolled ? 'border-separator' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-[var(--nav-height)] max-w-[1120px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={sectionHref(locale, 'calculator')}
          aria-label={m.a11y.home}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-sm text-headline text-text-primary"
        >
          <Logo />
          <span>{m.app.name}</span>
        </Link>

        <nav aria-label={m.a11y.sections} className="mx-auto hidden w-full max-w-[520px] md:block">
          <SegmentTrack count={SECTIONS.length} index={activeIndex}>
            <ul className="relative z-10 flex">
              {SECTIONS.map((s) => {
                const Icon = SECTION_ICONS[s];
                const current = s === active;
                return (
                  <li key={s} className="flex flex-1 basis-0">
                    <Link
                      href={sectionHref(locale, s)}
                      aria-current={current ? 'page' : undefined}
                      className={segmentItemClass(current)}
                    >
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="hidden lg:block" />
                      {m.sections[s].nav}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </SegmentTrack>
        </nav>

        <div className="ml-auto md:ml-0">
          <LanguageSwitch />
        </div>
      </div>
    </header>
  );
}
