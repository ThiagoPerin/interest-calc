'use client';

import { Info, TriangleAlert } from 'lucide-react';
import { useId, useState } from 'react';
import { NumberField } from '@/components/ui/NumberField';
import { Switch } from '@/components/ui/Switch';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/cn';
import { formatPercent } from '@/lib/format';
import { LIMITS } from '@/lib/validation';
import { FIELD_IDS, realRatePercent } from '@/state/derive';
import { useInputs } from '@/state/InputsProvider';

/**
 * Faixa global "Mostrar em valores de hoje" (02-design.md, 3.4): mesma posição em todas as
 * seções. Ligada, todos os resultados usam a taxa real (aportes reajustados pela inflação).
 */
export function TodayValuesStrip() {
  const { locale, m, t } = useI18n();
  const { inputs, update } = useInputs();
  const labelId = useId();
  const switchId = useId();
  const infoId = useId();
  const [infoOpen, setInfoOpen] = useState(false);
  const real = realRatePercent(inputs);
  const negative = real !== undefined && real < 0;

  return (
    <section aria-label={m.global.todayToggle} className="card mb-4 px-4 py-3 lg:mb-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex min-h-11 items-center gap-3">
          <Switch
            id={switchId}
            checked={inputs.todayValues}
            onChange={(todayValues) => update({ todayValues })}
            labelledBy={labelId}
          />
          <label id={labelId} htmlFor={switchId} className="cursor-pointer text-subheadline font-semibold">
            {m.global.todayToggle}
          </label>
        </div>

        {inputs.todayValues && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <NumberField
              id={FIELD_IDS.inflation}
              layout="inline"
              label={m.global.inflation}
              srUnit={m.global.inflationLabel}
              value={inputs.inflation}
              onChange={(inflation) => update({ inflation })}
              spec={LIMITS.inflation}
              kind="percent"
              suffix={m.global.perYear}
            />
            {real !== undefined && (
              <p
                className={cn(
                  'num flex items-center gap-1 text-footnote',
                  negative ? 'text-warning' : 'text-text-secondary',
                )}
              >
                {negative && <TriangleAlert size={14} aria-hidden="true" />}
                {t(m.global.realRate, { x: formatPercent(real, locale) })}
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          aria-expanded={infoOpen}
          aria-controls={infoId}
          aria-label={m.global.infoButton}
          onClick={() => setInfoOpen((o) => !o)}
          className="ml-auto inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-accent [@media(hover:hover)]:hover:bg-accent-tint"
        >
          <Info size={18} aria-hidden="true" />
        </button>
      </div>

      {inputs.todayValues && <p className="mt-1 text-footnote text-text-secondary">{m.global.premise}</p>}
      <p id={infoId} hidden={!infoOpen} className="mt-1 text-footnote text-text-secondary">
        {m.global.info}
      </p>
    </section>
  );
}
