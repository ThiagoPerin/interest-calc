'use client';

import { HeroCard } from '@/components/ui/HeroCard';
import { StateCard } from '@/components/ui/StateCard';
import { useI18n } from '@/i18n/I18nProvider';

/** Herói vazio + resumo de erro com atalho para o primeiro campo inválido (V1). */
export function InvalidResult({ label, invalid }: { label: string; invalid: string[] }) {
  const { m, t } = useI18n();
  return (
    <>
      <HeroCard label={label} value="—" empty emptyText={m.state.empty} />
      <StateCard
        variant="danger"
        role="alert"
        title={invalid.length === 1 ? m.state.invalidOne : t(m.state.invalidMany, { n: invalid.length })}
        action={{
          label: m.state.invalidAction,
          onClick: () => document.getElementById(invalid[0])?.focus(),
        }}
      />
    </>
  );
}

/** Aviso de rendimento real negativo (inflação acima da taxa, CA5.4). */
export function NegativeRealWarning() {
  const { m } = useI18n();
  return (
    <StateCard variant="warning" title={m.state.negativeRealTitle}>
      {m.state.negativeRealBody}
    </StateCard>
  );
}
