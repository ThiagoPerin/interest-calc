'use client';

import { TodayValuesStrip } from '@/components/global/TodayValuesStrip';
import { PageContainer, PageHeader } from './PageHeader';

/** Moldura comum das seções: título + pergunta → faixa global "valores de hoje" → conteúdo. */
export function SectionFrame({ title, question, children }: { title: string; question: string; children?: React.ReactNode }) {
  return (
    <PageContainer>
      <PageHeader title={title} question={question} />
      <TodayValuesStrip />
      {children}
    </PageContainer>
  );
}
