'use client';

import { useI18n } from '@/i18n/I18nProvider';
import type { SectionId } from '@/i18n/routes';

/** Seleciona a tela de cada seção. */
export function SectionView({ section }: { section: SectionId }) {
  const { m } = useI18n();
  const s = m.sections[section];
  return (
    <main id="conteudo">
      <h1>{s.title}</h1>
      <p>{'questionStatic' in s ? s.questionStatic : s.question}</p>
    </main>
  );
}
