'use client';

import type { SectionId } from '@/i18n/routes';
import { CalculatorSection } from './CalculatorSection';
import { CompareSection } from './CompareSection';
import { GoalSection } from './GoalSection';
import { IncomeSection } from './IncomeSection';

const VIEWS: Record<SectionId, () => React.ReactNode> = {
  calculator: CalculatorSection,
  goal: GoalSection,
  income: IncomeSection,
  compare: CompareSection,
};

/** Seleciona a tela de cada seção. */
export function SectionView({ section }: { section: SectionId }) {
  const View = VIEWS[section];
  return <View />;
}
