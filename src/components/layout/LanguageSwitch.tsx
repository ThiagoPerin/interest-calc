'use client';

import { usePathname, useRouter } from 'next/navigation';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useI18n } from '@/i18n/I18nProvider';
import { sectionFromPathname, sectionHref } from '@/i18n/routes';
import type { Locale } from '@/lib/locale';

/** "PT | EN": navega para a rota equivalente e lembra a escolha (cookie lido no redirecionamento da raiz). */
export function LanguageSwitch() {
  const { locale, m } = useI18n();
  const pathname = usePathname();
  const router = useRouter();

  function change(next: Locale) {
    if (next === locale) return;
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    router.push(sectionHref(next, sectionFromPathname(locale, pathname)));
  }

  return (
    <SegmentedControl
      label={m.a11y.languageGroup}
      value={locale}
      onChange={change}
      className="w-[96px]"
      options={[
        { value: 'pt', label: <span lang="pt-BR">PT</span> },
        { value: 'en', label: <span lang="en">EN</span> },
      ]}
    />
  );
}
