import { Calculator, GitCompareArrows, HandCoins, Target, type LucideIcon } from 'lucide-react';
import type { SectionId } from '@/i18n/routes';

export const SECTION_ICONS: Record<SectionId, LucideIcon> = {
  calculator: Calculator,
  goal: Target,
  income: HandCoins,
  compare: GitCompareArrows,
};
