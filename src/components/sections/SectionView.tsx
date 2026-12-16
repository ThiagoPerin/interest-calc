'use client';

import { SectionFrame } from '@/components/layout/SectionFrame';
import { useI18n } from '@/i18n/I18nProvider';
import type { SectionId } from '@/i18n/routes';
import { CalculatorSection } from './CalculatorSection';
import { GoalSection } from './GoalSection';
import { IncomeSection } from './IncomeSection';

/** Seleciona a tela de cada seção. */
export function SectionView({ section }: { section: SectionId }) {
  const { m } = useI18n();
  if (section === 'calculator') return <CalculatorSection />;
  if (section === 'goal') return <GoalSection />;
  if (section === 'income') return <IncomeSection />;
  const s = m.sections[section];
  return <SectionFrame title={s.title} question={s.question} />;
}
